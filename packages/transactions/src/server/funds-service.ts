import "server-only";
import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import type { AuthUser, WalletStatus } from "@repo/auth/types";
import { calculateWalletBalance } from "@repo/auth/lib/wallet";
import { Err } from "@repo/core/errors";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import { walletTable } from "@repo/database/schema/auth/wallet/wallet.table";
import {
  payoutMethodsTable,
  type PayoutMethodRow,
} from "@repo/database/schema/transactions/payout_methods/payout_methods.table";
import { transactionsTable } from "@repo/database/schema/transactions/transactions/transactions.table";
import { db, mapDbError, withTransaction } from "@repo/database/server";
import type { ResolvedSettingItem } from "@repo/settings/types";
import { getPublicSettings } from "@repo/settings/server";
import { normalizeWithdrawalTimeWindow } from "@repo/settings/withdrawal-time";
import {
  lockAndVerifyWalletForDelta,
  walletBreakdownSelect,
} from "./internal/wallet-tx";
import { assertWithdrawalEligibility } from "./internal/withdrawal-eligibility";
import {
  createPayoutMethodSchema,
  listTransactionsSchema,
  requestManualDepositSchema,
  requestManualWithdrawalSchema,
  type CreatePayoutMethodInput,
  type ListTransactionsInput,
  type RequestManualDepositInput,
  type RequestManualWithdrawalInput,
} from "../schemas";
import type {
  ListTransactionsResult,
  PayoutMethod,
  Transaction,
  UserFundsInitialData,
  UserFundsSettings,
} from "../types";
import {
  formatRupees,
  getTodayIstDateString,
  istDateToUtcRange,
} from "../utils";
import { mapTransactionRow } from "./transactions-service";

function mapPayoutMethodRow(row: PayoutMethodRow): PayoutMethod {
  return {
    id: row.id,
    authId: row.auth_id,
    type: row.type,
    title: row.title,
    upiId: row.upi_id,
    bankName: row.bank_name,
    accountNumber: row.account_number,
    ifscCode: row.ifsc_code,
    accountHolderName: row.account_holder_name,
    phoneNumber: row.phone_number,
    isDefault: row.is_default,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export function mapPublicSettingsToUserFundsSettings(
  settings: readonly ResolvedSettingItem[],
): UserFundsSettings {
  const bySlug = new Map(settings.map((item) => [item.slug, item.value]));

  const num = (slug: string, fallback: number): number => {
    const val = bySlug.get(slug);
    return typeof val === "number" && val > 0 ? val : fallback;
  };

  const str = (slug: string): string => {
    const val = bySlug.get(slug);
    return typeof val === "string" ? val : "";
  };

  return {
    maintenanceMode: Boolean(bySlug.get("maintenance_mode")),
    withdrawalEnabled: bySlug.get("withdrawal_enabled") !== false,
    withdrawalTimeWindow: normalizeWithdrawalTimeWindow(
      bySlug.get("withdrawal_time_window"),
    ),
    automaticDepositEnabled: bySlug.get("automatic_deposit_enabled") !== false,
    manualDepositEnabled: bySlug.get("manual_deposit_enabled") !== false,
    minDepositRupees: num("min_deposit_rupees", 500),
    maxDepositRupees: num("max_deposit_rupees", 100000),
    minWithdrawalRupees: num("min_withdrawal_rupees", 1000),
    maxDailyWithdrawalRupees: num("max_daily_withdrawal_rupees", 50000),
    lowBalanceThresholdRupees: num("low_balance_threshold_rupees", 100),
    depositUpiId: str("deposit_upi_id").trim(),
    depositUpiName: str("deposit_upi_name").trim(),
    whatsappNumber: str("whatsapp_number").trim(),
    whatsappLink: str("whatsapp_link").trim(),
  };
}

export async function getUserFundsSettings(
  authId?: string,
): Promise<UserFundsSettings> {
  const settings = await getPublicSettings(authId);
  return mapPublicSettingsToUserFundsSettings(settings);
}

export async function getUserAccountActive(authId: string): Promise<boolean> {
  const [row] = await db
    .select({
      isActive: authTable.is_active,
    })
    .from(authTable)
    .where(eq(authTable.id, authId))
    .limit(1);

  if (!row) {
    throw Err.notFound("User account not found");
  }

  return row.isActive;
}

export async function getUserWalletAccount(authId: string): Promise<{
  isAccountActive: boolean;
  walletBalance: number;
  walletStatus: WalletStatus;
  isWithdrawalEnabled: boolean;
  hasDeposited: boolean;
  hasPlayedBet: boolean;
}> {
  const [row] = await db
    .select({
      isActive: authTable.is_active,
      status: walletTable.status,
      isWithdrawalEnabled: walletTable.is_withdrawal_enabled,
      ...walletBreakdownSelect,
    })
    .from(authTable)
    .leftJoin(walletTable, eq(authTable.id, walletTable.auth_id))
    .where(eq(authTable.id, authId))
    .limit(1);

  if (!row) {
    throw Err.notFound("User account not found");
  }

  return {
    isAccountActive: row.isActive,
    walletBalance: calculateWalletBalance(row),
    walletStatus: row.status ?? "active",
    isWithdrawalEnabled: row.isWithdrawalEnabled ?? true,
    hasDeposited: Number(row.deposit ?? 0) > 0,
    hasPlayedBet: Number(row.bet ?? 0) > 0,
  };
}

export async function listUserTransactions(
  caller: AuthUser,
  input: Omit<ListTransactionsInput, "authId"> = {},
): Promise<ListTransactionsResult> {
  const parsed = listTransactionsSchema.parse(input);
  const page = parsed.page ?? 1;
  const limit = parsed.limit ?? 30;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [eq(transactionsTable.auth_id, caller.id)];

  if (parsed.kind && parsed.kind !== "all") {
    if (parsed.kind === "other") {
      conditions.push(
        inArray(transactionsTable.kind, [
          "bet",
          "bet_win",
          "bet_refund",
          "settlement_add",
          "settlement_subtract",
          "bonus",
        ]),
      );
    } else {
      conditions.push(eq(transactionsTable.kind, parsed.kind));
    }
  }

  if (parsed.status && parsed.status !== "all") {
    conditions.push(eq(transactionsTable.status, parsed.status));
  }

  const { fromUtc, toUtc } = istDateToUtcRange(parsed.dateFrom, parsed.dateTo);
  if (fromUtc) {
    conditions.push(gte(transactionsTable.created_at, fromUtc));
  }
  if (toUtc) {
    conditions.push(lte(transactionsTable.created_at, toUtc));
  }

  if (parsed.search?.trim()) {
    const pattern = `%${parsed.search.trim()}%`;
    const searchCond = or(
      ilike(transactionsTable.note, pattern),
      sql`${transactionsTable.id}::text ILIKE ${pattern}`,
    );
    if (searchCond) conditions.push(searchCond);
  }

  const whereClause = and(...conditions);

  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(transactionsTable)
      .where(whereClause)
      .orderBy(desc(transactionsTable.created_at), desc(transactionsTable.id))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(transactionsTable).where(whereClause),
  ]);

  return {
    transactions: rows.map((row) => mapTransactionRow(row)),
    total: Number(totalRows[0]?.total ?? 0),
  };
}

export async function listUserPayoutMethods(
  caller: AuthUser,
): Promise<PayoutMethod[]> {
  const rows = await db
    .select()
    .from(payoutMethodsTable)
    .where(eq(payoutMethodsTable.auth_id, caller.id))
    .orderBy(
      desc(payoutMethodsTable.is_default),
      desc(payoutMethodsTable.created_at),
    );

  return rows.map(mapPayoutMethodRow);
}

export async function createUserPayoutMethod(
  caller: AuthUser,
  input: CreatePayoutMethodInput,
): Promise<PayoutMethod> {
  const parsed = createPayoutMethodSchema.parse(input);
  const settings = await getUserFundsSettings(caller.id);

  if (settings.maintenanceMode) {
    throw Err.validation("Temporarily restricted during system maintenance.");
  }

  if (!settings.withdrawalEnabled) {
    throw Err.forbidden(
      "Withdrawals are currently disabled across the website.",
    );
  }

  const title =
    parsed.title?.trim() ||
    (parsed.type === "upi"
      ? "UPI ID"
      : parsed.type === "bank"
        ? parsed.bankName?.trim() || "Bank Account"
        : "Mobile Number");

  try {
    return await withTransaction(async (tx) => {
      const existing = await tx
        .select({ id: payoutMethodsTable.id })
        .from(payoutMethodsTable)
        .where(eq(payoutMethodsTable.auth_id, caller.id))
        .limit(1);

      const isDefault = existing.length === 0;

      const [inserted] = await tx
        .insert(payoutMethodsTable)
        .values({
          auth_id: caller.id,
          type: parsed.type,
          title,
          upi_id: parsed.type === "upi" ? parsed.upiId?.trim() || null : null,
          bank_name:
            parsed.type === "bank" ? parsed.bankName?.trim() || null : null,
          account_number:
            parsed.type === "bank"
              ? parsed.accountNumber?.trim() || null
              : null,
          ifsc_code:
            parsed.type === "bank"
              ? parsed.ifscCode?.trim().toUpperCase() || null
              : null,
          account_holder_name:
            parsed.type === "bank"
              ? parsed.accountHolderName?.trim() || null
              : null,
          phone_number:
            parsed.type === "phone" ? parsed.phoneNumber?.trim() || null : null,
          is_default: isDefault,
        })
        .returning();

      if (!inserted) {
        throw Err.internal("Failed to save payout method");
      }

      return mapPayoutMethodRow(inserted);
    });
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function deleteUserPayoutMethod(
  caller: AuthUser,
  id: string,
): Promise<{ id: string }> {
  try {
    const [deleted] = await db
      .delete(payoutMethodsTable)
      .where(
        and(
          eq(payoutMethodsTable.id, id),
          eq(payoutMethodsTable.auth_id, caller.id),
        ),
      )
      .returning({ id: payoutMethodsTable.id });

    if (!deleted) {
      throw Err.notFound("Payout method not found");
    }

    return deleted;
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function requestManualDeposit(
  caller: AuthUser,
  input: RequestManualDepositInput,
): Promise<Transaction> {
  const parsed = requestManualDepositSchema.parse(input);
  const settings = await getUserFundsSettings(caller.id);

  if (settings.maintenanceMode) {
    throw Err.validation("Temporarily restricted during system maintenance.");
  }

  if (!settings.manualDepositEnabled) {
    throw Err.forbidden("Manual UPI deposits are currently disabled.");
  }

  if (parsed.amount < settings.minDepositRupees) {
    throw Err.validation(
      `Minimum deposit amount is ${formatRupees(settings.minDepositRupees)}`,
    );
  }

  if (parsed.amount > settings.maxDepositRupees) {
    throw Err.validation(
      `Maximum deposit limit is ${formatRupees(settings.maxDepositRupees)}`,
    );
  }

  const cleanUtr = parsed.utr?.trim();
  const note = cleanUtr
    ? `Manual UPI Deposit | UTR: ${cleanUtr}`
    : "Manual UPI Deposit";

  try {
    return await withTransaction(async (tx) => {
      const [userRow] = await tx
        .select({ isActive: authTable.is_active })
        .from(authTable)
        .where(eq(authTable.id, caller.id))
        .limit(1);

      if (!userRow) {
        throw Err.notFound("User account not found");
      }

      if (!userRow.isActive) {
        throw Err.forbidden(
          "Your account is deactivated. Deposit requests are disabled.",
        );
      }

      await lockAndVerifyWalletForDelta(tx, caller.id, 0);

      const [inserted] = await tx
        .insert(transactionsTable)
        .values({
          auth_id: caller.id,
          amount: parsed.amount,
          kind: "deposit",
          status: "pending",
          note,
          system_note: "mode:manual",
          ref_id: null,
          is_automatic: false,
        })
        .returning();

      if (!inserted) {
        throw Err.internal("Failed to create deposit request");
      }

      return mapTransactionRow(inserted);
    });
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function requestManualWithdrawal(
  caller: AuthUser,
  input: RequestManualWithdrawalInput,
): Promise<Transaction> {
  const parsed = requestManualWithdrawalSchema.parse(input);
  const settings = await getUserFundsSettings(caller.id);

  if (settings.maintenanceMode) {
    throw Err.validation("Temporarily restricted during system maintenance.");
  }

  if (!settings.withdrawalEnabled) {
    throw Err.forbidden(
      "Withdrawals are currently disabled across the website.",
    );
  }

  if (parsed.amount < settings.minWithdrawalRupees) {
    throw Err.validation(
      `Minimum withdrawal amount is ${formatRupees(settings.minWithdrawalRupees)}`,
    );
  }

  if (parsed.amount > settings.maxDailyWithdrawalRupees) {
    throw Err.validation(
      `Maximum daily withdrawal limit is ${formatRupees(settings.maxDailyWithdrawalRupees)}`,
    );
  }

  try {
    return await withTransaction(async (tx) => {
      const [method] = await tx
        .select()
        .from(payoutMethodsTable)
        .where(
          and(
            eq(payoutMethodsTable.id, parsed.payoutMethodId),
            eq(payoutMethodsTable.auth_id, caller.id),
          ),
        )
        .limit(1);

      if (!method) {
        throw Err.validation("Selected payout method was not found");
      }

      const [userRow] = await tx
        .select({
          isActive: authTable.is_active,
        })
        .from(authTable)
        .where(eq(authTable.id, caller.id))
        .limit(1);

      if (!userRow) {
        throw Err.notFound("User account not found");
      }

      if (!userRow.isActive) {
        throw Err.forbidden(
          "Your account is deactivated. Withdrawal requests are prohibited.",
        );
      }

      // Lock the user's wallet row upfront so daily limits, eligibility, and deduction serialize atomically.
      const currentBalance = await lockAndVerifyWalletForDelta(
        tx,
        caller.id,
        0,
      );

      const [lockedWallet] = await tx
        .select({
          isWithdrawalEnabled: walletTable.is_withdrawal_enabled,
          deposit: walletTable.deposit,
          bet: walletTable.bet,
        })
        .from(walletTable)
        .where(eq(walletTable.auth_id, caller.id))
        .limit(1);

      assertWithdrawalEligibility({
        withdrawalEnabled: settings.withdrawalEnabled,
        isWithdrawalEnabled: lockedWallet?.isWithdrawalEnabled ?? true,
        withdrawalTimeWindow: settings.withdrawalTimeWindow,
        walletBalance: currentBalance,
        minWithdrawalRupees: settings.minWithdrawalRupees,
        depositTotal: Number(lockedWallet?.deposit ?? 0),
        betTotal: Number(lockedWallet?.bet ?? 0),
      });

      const todayIst = getTodayIstDateString();
      const { fromUtc, toUtc } = istDateToUtcRange(todayIst, todayIst);
      const dailyConditions: SQL[] = [
        eq(transactionsTable.auth_id, caller.id),
        eq(transactionsTable.kind, "withdrawal"),
        inArray(transactionsTable.status, ["pending", "success"]),
      ];
      if (fromUtc)
        dailyConditions.push(gte(transactionsTable.created_at, fromUtc));
      if (toUtc) dailyConditions.push(lte(transactionsTable.created_at, toUtc));

      const [dailyAgg] = await tx
        .select({
          usedToday: sql<number>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
        })
        .from(transactionsTable)
        .where(and(...dailyConditions));

      const usedToday = Number(dailyAgg?.usedToday ?? 0);
      if (usedToday + parsed.amount > settings.maxDailyWithdrawalRupees) {
        const remaining = Math.max(
          0,
          settings.maxDailyWithdrawalRupees - usedToday,
        );
        throw Err.validation(
          `Daily withdrawal limit exceeded. Remaining today: ${formatRupees(remaining)}`,
        );
      }

      await lockAndVerifyWalletForDelta(tx, caller.id, -parsed.amount);

      const payoutDetails =
        method.type === "upi"
          ? `UPI: ${method.upi_id}`
          : method.type === "bank"
            ? `Bank: ${method.bank_name || "Bank"} (A/C: ${method.account_number}, IFSC: ${method.ifsc_code})`
            : `Phone: ${method.phone_number}`;

      const [inserted] = await tx
        .insert(transactionsTable)
        .values({
          auth_id: caller.id,
          amount: parsed.amount,
          kind: "withdrawal",
          status: "pending",
          note: payoutDetails,
          system_note: "User withdrawal request",
          ref_id: null,
          is_automatic: false,
        })
        .returning();

      if (!inserted) {
        throw Err.internal("Failed to create withdrawal request");
      }

      return mapTransactionRow(inserted);
    });
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function getUserFundsInitialData(
  caller: AuthUser,
): Promise<UserFundsInitialData> {
  const [walletAccount, settings, payoutMethods, transactions] =
    await Promise.all([
      getUserWalletAccount(caller.id),
      getUserFundsSettings(caller.id),
      listUserPayoutMethods(caller),
      listUserTransactions(caller, { page: 1, limit: 30 }),
    ]);

  return {
    isAccountActive: walletAccount.isAccountActive,
    walletBalance: walletAccount.walletBalance,
    walletStatus: walletAccount.walletStatus,
    isWithdrawalEnabled: walletAccount.isWithdrawalEnabled,
    hasDeposited: walletAccount.hasDeposited,
    hasPlayedBet: walletAccount.hasPlayedBet,
    settings,
    payoutMethods,
    transactions,
  };
}
