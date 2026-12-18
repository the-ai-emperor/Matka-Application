import "server-only";
import {
  and,
  asc,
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
import type { AdminActor } from "@repo/auth/types";
import { processDepositApprovalBonusesInTx } from "@repo/bonuses/server";
import { Err } from "@repo/core/errors";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import {
  transactionsTable,
  type TransactionRow,
} from "@repo/database/schema/transactions/transactions/transactions.table";
import {
  buildAdminUserScopeCondition,
  db,
  getAdminUserDataScope,
  mapDbError,
  withTransaction,
} from "@repo/database/server";
import {
  adminWalletAdjustmentSchema,
  listTransactionsSchema,
  transactionStatsParamsSchema,
  updateTransactionDetailsSchema,
  updateTransactionStatusSchema,
  type AdminWalletAdjustmentInput,
  type ListTransactionsInput,
  type TransactionStatsParamsInput,
  type UpdateTransactionDetailsInput,
  type UpdateTransactionStatusInput,
} from "../schemas";
import type {
  ListTransactionsResult,
  Transaction,
  TransactionStats,
  TransactionUserInfo,
} from "../types";
import { istDateToUtcRange } from "../utils";
import {
  getAppliedWalletDelta,
  lockAndVerifyWalletForDelta,
  readWalletBalance,
} from "./internal/wallet-tx";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

export function mapUserSummary(
  row?: {
    id: string;
    name: string;
    phone: string;
    user_type: TransactionUserInfo["userType"];
    is_active: boolean;
  } | null,
): TransactionUserInfo | null {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    userType: row.user_type,
    isActive: row.is_active,
  };
}

export function mapTransactionRow(
  row: TransactionRow,
  user?: TransactionUserInfo | null,
): Transaction {
  return {
    id: row.id,
    authId: row.auth_id,
    amount: Number(row.amount),
    kind: row.kind,
    status: row.status,
    note: row.note,
    systemNote: row.system_note,
    refId: row.ref_id,
    isAutomatic: row.is_automatic,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    user: user ?? null,
  };
}

function buildTransactionConditions(params: {
  authId?: string;
  kind?: ListTransactionsInput["kind"];
  status?: ListTransactionsInput["status"];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}): SQL[] {
  const conditions: SQL[] = [];

  if (params.authId) {
    conditions.push(eq(transactionsTable.auth_id, params.authId));
  }

  if (params.kind && params.kind !== "all") {
    if (params.kind === "other") {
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
      conditions.push(eq(transactionsTable.kind, params.kind));
    }
  }

  if (params.status && params.status !== "all") {
    conditions.push(eq(transactionsTable.status, params.status));
  }

  const { fromUtc, toUtc } = istDateToUtcRange(params.dateFrom, params.dateTo);
  if (fromUtc) {
    conditions.push(gte(transactionsTable.created_at, fromUtc));
  }
  if (toUtc) {
    conditions.push(lte(transactionsTable.created_at, toUtc));
  }

  if (params.search?.trim()) {
    const pattern = `%${params.search.trim()}%`;
    const searchCond = or(
      ilike(transactionsTable.note, pattern),
      ilike(transactionsTable.system_note, pattern),
      sql`${transactionsTable.id}::text ILIKE ${pattern}`,
      ilike(authTable.name, pattern),
      ilike(authTable.phone, pattern),
    );
    if (searchCond) conditions.push(searchCond);
  }

  return conditions;
}

export async function listTransactionsForAdmin(
  caller: AdminActor,
  input: ListTransactionsInput = {},
): Promise<ListTransactionsResult> {
  assertAdmin(caller);
  const parsed = listTransactionsSchema.parse(input);
  const page = parsed.page ?? 1;
  const limit = parsed.limit ?? 25;
  const offset = (page - 1) * limit;

  const conditions = buildTransactionConditions(parsed);
  if (!parsed.authId) {
    const scope = await getAdminUserDataScope();
    const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
    if (scopeCond) {
      conditions.push(scopeCond);
    }
  }
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortCol =
    parsed.sortBy === "amount"
      ? transactionsTable.amount
      : parsed.sortBy === "status"
        ? transactionsTable.status
        : parsed.sortBy === "kind"
          ? transactionsTable.kind
          : transactionsTable.created_at;

  const orderExpr =
    parsed.sortDirection === "asc" ? asc(sortCol) : desc(sortCol);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        tx: transactionsTable,
        user: {
          id: authTable.id,
          name: authTable.name,
          phone: authTable.phone,
          user_type: authTable.user_type,
          is_active: authTable.is_active,
        },
      })
      .from(transactionsTable)
      .leftJoin(authTable, eq(transactionsTable.auth_id, authTable.id))
      .where(whereClause)
      .orderBy(orderExpr, desc(transactionsTable.id))
      .limit(limit)
      .offset(offset),
    db
      .select({ total: count() })
      .from(transactionsTable)
      .leftJoin(authTable, eq(transactionsTable.auth_id, authTable.id))
      .where(whereClause),
  ]);

  return {
    transactions: rows.map((row) =>
      mapTransactionRow(row.tx, mapUserSummary(row.user)),
    ),
    total: Number(totalRows[0]?.total ?? 0),
  };
}

export async function getTransactionStatsForAdmin(
  caller: AdminActor,
  input: TransactionStatsParamsInput = {},
): Promise<TransactionStats> {
  assertAdmin(caller);
  const parsed = transactionStatsParamsSchema.parse(input);
  const conditions = buildTransactionConditions({
    authId: parsed.authId,
    dateFrom: parsed.dateFrom,
    dateTo: parsed.dateTo,
  });
  if (!parsed.authId) {
    const scope = await getAdminUserDataScope();
    const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
    if (scopeCond) {
      conditions.push(scopeCond);
    }
  }
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [row] = await db
    .select({
      totalCount: count(),
      successCount: sql<number>`COUNT(*) FILTER (WHERE ${transactionsTable.status} = 'success')`,
      failedCount: sql<number>`COUNT(*) FILTER (WHERE ${transactionsTable.status} = 'failed')`,
      pendingCount: sql<number>`COUNT(*) FILTER (WHERE ${transactionsTable.status} = 'pending')`,
      totalVolume: sql<number>`COALESCE(SUM(${transactionsTable.amount}), 0)`,
      totalDeposit: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'success' AND ${transactionsTable.kind} = 'deposit'), 0)`,
      totalWithdrawal: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'success' AND ${transactionsTable.kind} = 'withdrawal'), 0)`,
      pendingWithdrawal: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'pending' AND ${transactionsTable.kind} = 'withdrawal'), 0)`,
      betsInflow: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'success' AND ${transactionsTable.kind} = 'bet'), 0)`,
      betsPayout: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'success' AND ${transactionsTable.kind} = 'bet_win'), 0)`,
      bonusGiven: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'success' AND ${transactionsTable.kind} = 'bonus'), 0)`,
      settlementAdd: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'success' AND ${transactionsTable.kind} = 'settlement_add'), 0)`,
      settlementSubtract: sql<number>`COALESCE(SUM(${transactionsTable.amount}) FILTER (WHERE ${transactionsTable.status} = 'success' AND ${transactionsTable.kind} = 'settlement_subtract'), 0)`,
    })
    .from(transactionsTable)
    .leftJoin(authTable, eq(transactionsTable.auth_id, authTable.id))
    .where(whereClause);

  const totalDeposit = Number(row?.totalDeposit ?? 0);
  const totalWithdrawal = Number(row?.totalWithdrawal ?? 0);
  const pendingWithdrawal = Number(row?.pendingWithdrawal ?? 0);
  const betsInflow = Number(row?.betsInflow ?? 0);
  const betsPayout = Number(row?.betsPayout ?? 0);

  return {
    totalCount: Number(row?.totalCount ?? 0),
    successCount: Number(row?.successCount ?? 0),
    failedCount: Number(row?.failedCount ?? 0),
    pendingCount: Number(row?.pendingCount ?? 0),
    totalVolume: Number(row?.totalVolume ?? 0),
    totalDeposit,
    totalWithdrawal,
    pendingWithdrawal,
    netMargin: totalDeposit - totalWithdrawal,
    betsInflow,
    betsPayout,
    bonusGiven: Number(row?.bonusGiven ?? 0),
    settlementAdd: Number(row?.settlementAdd ?? 0),
    settlementSubtract: Number(row?.settlementSubtract ?? 0),
    netMovement: betsInflow - betsPayout,
  };
}

export async function getTransactionByIdForAdmin(
  caller: AdminActor,
  id: string,
): Promise<Transaction | null> {
  assertAdmin(caller);

  const [row] = await db
    .select({
      tx: transactionsTable,
      user: {
        id: authTable.id,
        name: authTable.name,
        phone: authTable.phone,
        user_type: authTable.user_type,
        is_active: authTable.is_active,
      },
    })
    .from(transactionsTable)
    .leftJoin(authTable, eq(transactionsTable.auth_id, authTable.id))
    .where(eq(transactionsTable.id, id))
    .limit(1);

  if (!row) return null;
  return mapTransactionRow(row.tx, mapUserSummary(row.user));
}

export async function updateTransactionStatusByAdmin(
  caller: AdminActor,
  input: UpdateTransactionStatusInput,
): Promise<Transaction> {
  assertAdmin(caller);
  const parsed = updateTransactionStatusSchema.parse(input);

  try {
    const updatedId = await withTransaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(transactionsTable)
        .where(eq(transactionsTable.id, parsed.id))
        .for("update")
        .limit(1);

      if (!current) {
        throw Err.notFound("Transaction not found");
      }

      if (current.status === parsed.status) {
        throw Err.validation(
          `Transaction is already marked as ${parsed.status}`,
        );
      }

      const oldDelta = getAppliedWalletDelta(
        current.kind,
        current.status,
        Number(current.amount),
      );
      const newDelta = getAppliedWalletDelta(
        current.kind,
        parsed.status,
        Number(current.amount),
      );

      await lockAndVerifyWalletForDelta(
        tx,
        current.auth_id,
        newDelta - oldDelta,
      );

      let nextNote = current.note;
      let nextSystemNote = current.system_note;

      if (parsed.note) {
        if (current.note && current.note.trim()) {
          const prefix = current.system_note ? `${current.system_note} | ` : "";
          nextSystemNote = `${prefix}Admin: ${parsed.note}`;
        } else {
          nextNote = parsed.note;
        }
      }

      const [updated] = await tx
        .update(transactionsTable)
        .set({
          status: parsed.status,
          note: nextNote,
          system_note: nextSystemNote,
        })
        .where(eq(transactionsTable.id, parsed.id))
        .returning({ id: transactionsTable.id });

      if (!updated) {
        throw Err.notFound("Transaction not found");
      }

      if (current.kind === "deposit" && parsed.status === "success") {
        await processDepositApprovalBonusesInTx(tx, {
          authId: current.auth_id,
          depositTransactionId: updated.id,
          depositAmount: Number(current.amount),
        });
      }

      return updated.id;
    });

    const enriched = await getTransactionByIdForAdmin(caller, updatedId);
    if (!enriched) throw Err.notFound("Transaction not found");
    return enriched;
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function updateTransactionDetailsByAdmin(
  caller: AdminActor,
  input: UpdateTransactionDetailsInput,
): Promise<Transaction> {
  assertAdmin(caller);
  const parsed = updateTransactionDetailsSchema.parse(input);

  try {
    const updatedId = await withTransaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(transactionsTable)
        .where(eq(transactionsTable.id, parsed.id))
        .for("update")
        .limit(1);

      if (!existing) {
        throw Err.notFound("Transaction not found");
      }

      const nextAmount =
        parsed.amount !== undefined ? parsed.amount : Number(existing.amount);
      const nextKind = parsed.kind !== undefined ? parsed.kind : existing.kind;
      const nextStatus =
        parsed.status !== undefined ? parsed.status : existing.status;

      const oldDelta = getAppliedWalletDelta(
        existing.kind,
        existing.status,
        Number(existing.amount),
      );
      const newDelta = getAppliedWalletDelta(nextKind, nextStatus, nextAmount);

      await lockAndVerifyWalletForDelta(
        tx,
        existing.auth_id,
        newDelta - oldDelta,
      );

      const updates: Partial<typeof transactionsTable.$inferInsert> = {};
      if (parsed.amount !== undefined) updates.amount = parsed.amount;
      if (parsed.kind !== undefined) updates.kind = parsed.kind;
      if (parsed.status !== undefined) updates.status = parsed.status;
      if (parsed.note !== undefined) updates.note = parsed.note || null;
      if (parsed.systemNote !== undefined) {
        updates.system_note = parsed.systemNote || null;
      }

      const [updated] = await tx
        .update(transactionsTable)
        .set(updates)
        .where(eq(transactionsTable.id, parsed.id))
        .returning({ id: transactionsTable.id });

      if (!updated) {
        throw Err.notFound("Transaction not found");
      }

      if (
        nextKind === "deposit" &&
        nextStatus === "success" &&
        existing.status !== "success"
      ) {
        await processDepositApprovalBonusesInTx(tx, {
          authId: existing.auth_id,
          depositTransactionId: updated.id,
          depositAmount: nextAmount,
        });
      }

      return updated.id;
    });

    const enriched = await getTransactionByIdForAdmin(caller, updatedId);
    if (!enriched) throw Err.notFound("Transaction not found");
    return enriched;
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function deleteTransactionByAdmin(
  caller: AdminActor,
  id: string,
): Promise<{ id: string }> {
  assertAdmin(caller);

  try {
    return await withTransaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(transactionsTable)
        .where(eq(transactionsTable.id, id))
        .for("update")
        .limit(1);

      if (!existing) {
        throw Err.notFound("Transaction not found");
      }

      const appliedDelta = getAppliedWalletDelta(
        existing.kind,
        existing.status,
        Number(existing.amount),
      );
      await lockAndVerifyWalletForDelta(tx, existing.auth_id, -appliedDelta);

      const [deleted] = await tx
        .delete(transactionsTable)
        .where(eq(transactionsTable.id, id))
        .returning({ id: transactionsTable.id });

      if (!deleted) {
        throw Err.notFound("Transaction not found");
      }

      return deleted;
    });
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function adjustUserWalletByAdmin(
  caller: AdminActor,
  input: AdminWalletAdjustmentInput,
): Promise<{ transaction: Transaction; balance: number }> {
  assertAdmin(caller);
  const parsed = adminWalletAdjustmentSchema.parse(input);

  try {
    const result = await withTransaction(async (tx) => {
      const [userRow] = await tx
        .select({ id: authTable.id })
        .from(authTable)
        .where(eq(authTable.id, parsed.authId))
        .limit(1);

      if (!userRow) {
        throw Err.notFound("User not found");
      }

      const isAdd = parsed.type === "add";
      const delta = isAdd ? parsed.amount : -parsed.amount;
      await lockAndVerifyWalletForDelta(tx, parsed.authId, delta);

      const [inserted] = await tx
        .insert(transactionsTable)
        .values({
          auth_id: parsed.authId,
          amount: parsed.amount,
          kind: isAdd ? "settlement_add" : "settlement_subtract",
          status: "success",
          note: parsed.note?.trim() || null,
          system_note: isAdd ? "Admin added funds" : "Admin deducted funds",
          ref_id: null,
          is_automatic: false,
        })
        .returning({ id: transactionsTable.id });

      if (!inserted) {
        throw Err.internal("Failed to record wallet adjustment transaction");
      }

      const balance = await readWalletBalance(tx, parsed.authId);

      return { id: inserted.id, balance };
    });

    const transaction = await getTransactionByIdForAdmin(caller, result.id);
    if (!transaction) {
      throw Err.notFound("Transaction not found");
    }

    return { transaction, balance: result.balance };
  } catch (err) {
    throw mapDbError(err);
  }
}
