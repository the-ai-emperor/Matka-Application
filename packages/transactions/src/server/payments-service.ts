import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import type { AdminActor, AuthUser } from "@repo/auth/types";
import { processDepositApprovalBonusesInTx } from "@repo/bonuses/server";
import { envs } from "@repo/config";
import { Err } from "@repo/core/errors";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import {
  paymentsTable,
  type PaymentRow,
} from "@repo/database/schema/transactions/payments/payments.table";
import { transactionsTable } from "@repo/database/schema/transactions/transactions/transactions.table";
import {
  buildAdminUserScopeCondition,
  db,
  getAdminUserDataScope,
  mapDbError,
  withTransaction,
} from "@repo/database/server";
import {
  checkPaymentStatusSchema,
  createDepositOrderSchema,
  initiateAutomaticDepositSchema,
  listPaymentsSchema,
  paymentIdSchema,
  paymentStatsParamsSchema,
  type CheckPaymentStatusInput,
  type CreateDepositOrderInput,
  type InitiateAutomaticDepositInput,
  type ListPaymentsInput,
  type PaymentStatsParamsInput,
} from "../schemas";
import type {
  AdminPaymentItem,
  AdminPaymentStats,
  CreateDepositOrderResult,
  ListAdminPaymentsResult,
  PaymentRecord,
  PaymentStatus,
  PaymentStatusResult,
  Transaction,
  TransactionUserInfo,
} from "../types";
import {
  MXPAY_STATUS_MAP,
  formatRupees,
  istDateToUtcRange,
  sanitizePaymentUrl,
} from "../utils";
import { getUserFundsSettings } from "./funds-service";
import { createMxpayOrder, getMxpayOrderStatus } from "./internal/mxpay-client";
import { lockAndVerifyWalletForDelta } from "./internal/wallet-tx";
import { mapTransactionRow, mapUserSummary } from "./transactions-service";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

function parseOptionalDate(value?: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function resolveAppBaseUrl(appOrigin: string): string {
  const configured =
    envs.SITE_URL.trim() ||
    envs.NEXT_PUBLIC_MAIN_SITE_URL.trim() ||
    appOrigin.trim();
  return configured.replace(/\/$/, "");
}

function mapPaymentRow(row: PaymentRow): PaymentRecord {
  const cleanUrl = sanitizePaymentUrl(row.payment_url);
  return {
    id: row.id,
    authId: row.auth_id,
    transactionId: row.transaction_id,
    gatewayOrderId: row.gateway_order_id,
    linkToken: row.link_token,
    paymentUrl: cleanUrl || null,
    provider: row.provider,
    merchantAccountId: row.merchant_account_id,
    accountLabel: row.account_label,
    template: row.template,
    amountRupees: Number(row.amount),
    currency: row.currency,
    status: row.status,
    mxpayStatus: row.mxpay_status,
    utr: row.utr,
    gatewayTxnId: row.gateway_txn_id,
    paidAt: row.paid_at ? row.paid_at.toISOString() : null,
    customerMobile: row.customer_mobile,
    remark: row.remark,
    errorCode: row.error_code,
    errorDescription: row.error_description,
    expiresAt: row.expires_at ? row.expires_at.toISOString() : null,
    capturedVia: row.captured_via,
    metadata: row.metadata ?? {},
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapAdminPaymentRow(
  row: PaymentRow,
  user?: TransactionUserInfo | null,
): AdminPaymentItem {
  return {
    ...mapPaymentRow(row),
    user: user ?? null,
  };
}

function mapCreateOrderResult(row: PaymentRow): CreateDepositOrderResult {
  const paymentUrl = sanitizePaymentUrl(row.payment_url);
  if (!row.gateway_order_id || !paymentUrl) {
    throw Err.internal("Incomplete payment gateway session");
  }
  return {
    paymentId: row.id,
    transactionId: row.transaction_id,
    orderId: row.gateway_order_id,
    linkToken: row.link_token,
    paymentUrl,
    amountRupees: Number(row.amount),
    currency: row.currency,
    expiresAt: row.expires_at ? row.expires_at.toISOString() : null,
    provider: row.provider,
  };
}

interface SettlePayload {
  status: Exclude<PaymentStatus, "pending">;
  mxpayStatus: string;
  utr?: string | null;
  gatewayTxnId?: string | null;
  paidAt?: Date | null;
  errorCode?: string | null;
  errorDescription?: string | null;
  capturedVia?: string | null;
}

async function settlePendingPaymentTx(
  paymentId: string,
  payload: SettlePayload,
): Promise<PaymentRow | null> {
  return withTransaction(async (tx) => {
    const now = new Date();
    const [updatedPayment] = await tx
      .update(paymentsTable)
      .set(
        payload.status === "captured"
          ? {
              status: "captured",
              mxpay_status: payload.mxpayStatus,
              utr: payload.utr ?? null,
              gateway_txn_id: payload.gatewayTxnId ?? null,
              paid_at: payload.paidAt ?? now,
              captured_via: payload.capturedVia ?? null,
              updated_at: now,
            }
          : {
              status: payload.status,
              mxpay_status: payload.mxpayStatus,
              error_code: payload.errorCode ?? null,
              error_description: payload.errorDescription ?? null,
              updated_at: now,
            },
      )
      .where(
        and(
          eq(paymentsTable.id, paymentId),
          eq(paymentsTable.status, "pending"),
        ),
      )
      .returning();

    if (!updatedPayment) {
      return null;
    }

    if (updatedPayment.transaction_id) {
      const targetTxStatus =
        payload.status === "captured" ? "success" : "failed";
      const [updatedTx] = await tx
        .update(transactionsTable)
        .set({
          status: targetTxStatus,
          updated_at: now,
        })
        .where(
          and(
            eq(transactionsTable.id, updatedPayment.transaction_id),
            eq(transactionsTable.status, "pending"),
          ),
        )
        .returning({
          id: transactionsTable.id,
          amount: transactionsTable.amount,
        });

      if (updatedTx && payload.status === "captured") {
        await processDepositApprovalBonusesInTx(tx, {
          authId: updatedPayment.auth_id,
          depositTransactionId: updatedTx.id,
          depositAmount: Number(updatedTx.amount),
        });
      }
    }

    return updatedPayment;
  });
}

function toStatusResult(row: PaymentRow): PaymentStatusResult {
  return {
    status: row.status,
    isCompleted: row.status !== "pending",
    amountRupees: Number(row.amount),
    utr: row.utr,
    paymentUrl: sanitizePaymentUrl(row.payment_url) || null,
  };
}

async function evaluateAndSyncPendingPayment(
  payment: PaymentRow,
  source: "poll" | "webhook" | "admin_verify",
): Promise<PaymentStatusResult> {
  if (payment.status !== "pending") {
    return toStatusResult(payment);
  }

  if (payment.expires_at && payment.expires_at < new Date()) {
    const expired = await settlePendingPaymentTx(payment.id, {
      status: "expired",
      mxpayStatus: "EXPIRED",
    });
    if (expired) {
      return toStatusResult(expired);
    }
    const [latest] = await db
      .select()
      .from(paymentsTable)
      .where(eq(paymentsTable.id, payment.id))
      .limit(1);
    return latest
      ? toStatusResult(latest)
      : { status: "expired", isCompleted: true };
  }

  if (!payment.gateway_order_id) {
    return toStatusResult(payment);
  }

  let mxRes;
  try {
    mxRes = await getMxpayOrderStatus(payment.gateway_order_id);
  } catch (err) {
    if (source === "admin_verify") {
      throw err;
    }
    return toStatusResult(payment);
  }

  if (!mxRes.status || !mxRes.data) {
    if (source === "admin_verify") {
      throw Err.internal(
        mxRes.message || "Could not verify status with payment gateway",
      );
    }
    return toStatusResult(payment);
  }

  const mxStatus = mxRes.data.txn_status;
  const internalStatus = MXPAY_STATUS_MAP[mxStatus] ?? "pending";

  if (internalStatus === "pending") {
    return toStatusResult(payment);
  }

  const settled = await settlePendingPaymentTx(payment.id, {
    status: internalStatus,
    mxpayStatus: mxStatus,
    utr: mxRes.data.utr ?? null,
    gatewayTxnId: mxRes.data.gateway_txn ?? null,
    paidAt: parseOptionalDate(mxRes.data.paid_at),
    errorCode: mxRes.data.error_code ?? null,
    errorDescription: mxRes.data.error_description ?? null,
    capturedVia: source,
  });

  if (settled) {
    return toStatusResult(settled);
  }

  const [latest] = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.id, payment.id))
    .limit(1);
  return latest ? toStatusResult(latest) : toStatusResult(payment);
}

export async function getUserDepositTransactionById(
  caller: AuthUser,
  transactionId: string,
): Promise<Transaction | null> {
  const [row] = await db
    .select()
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.id, transactionId),
        eq(transactionsTable.auth_id, caller.id),
        eq(transactionsTable.kind, "deposit"),
      ),
    )
    .limit(1);

  return row ? mapTransactionRow(row) : null;
}

export async function initiateAutomaticDeposit(
  caller: AuthUser,
  input: InitiateAutomaticDepositInput,
): Promise<Transaction> {
  const parsed = initiateAutomaticDepositSchema.parse(input);
  const settings = await getUserFundsSettings(caller.id);

  if (settings.maintenanceMode) {
    throw Err.validation("Temporarily restricted during system maintenance.");
  }

  if (!settings.automaticDepositEnabled) {
    throw Err.forbidden("Instant UPI deposits are currently disabled.");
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
          note: "Auto deposit via MXPay",
          system_note: "mode:automatic",
          ref_id: null,
          is_automatic: true,
        })
        .returning();

      if (!inserted) {
        throw Err.internal("Failed to initiate deposit payment");
      }

      return mapTransactionRow(inserted);
    });
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function createOrResumeDepositOrder(
  caller: AuthUser,
  input: CreateDepositOrderInput & { appOrigin: string },
): Promise<CreateDepositOrderResult> {
  const parsed = createDepositOrderSchema.parse(input);
  const settings = await getUserFundsSettings(caller.id);

  if (settings.maintenanceMode) {
    throw Err.validation("Temporarily restricted during system maintenance.");
  }

  const [userRow] = await db
    .select({
      id: authTable.id,
      phone: authTable.phone,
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
      "Your account is deactivated. Deposit requests are disabled.",
    );
  }

  let resolvedAmount = parsed.amountRupees ?? 0;

  if (parsed.transactionId) {
    const [txRow] = await db
      .select()
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.id, parsed.transactionId),
          eq(transactionsTable.auth_id, caller.id),
          eq(transactionsTable.kind, "deposit"),
        ),
      )
      .limit(1);

    if (!txRow) {
      throw Err.notFound("Payment session not found");
    }

    if (txRow.status === "success") {
      throw Err.conflict("Deposit is already completed.");
    }

    if (txRow.status === "failed") {
      throw Err.validation(
        "This payment session has ended. Please start a new deposit.",
      );
    }

    resolvedAmount = Number(txRow.amount);

    const [existingByTx] = await db
      .select()
      .from(paymentsTable)
      .where(eq(paymentsTable.transaction_id, parsed.transactionId))
      .orderBy(desc(paymentsTable.created_at))
      .limit(1);

    if (existingByTx) {
      if (existingByTx.status === "captured") {
        throw Err.conflict("Deposit is already completed.");
      }
      if (
        existingByTx.status === "pending" &&
        (!existingByTx.expires_at || existingByTx.expires_at > new Date()) &&
        existingByTx.payment_url
      ) {
        return mapCreateOrderResult(existingByTx);
      }
      if (
        existingByTx.status === "pending" &&
        existingByTx.expires_at &&
        existingByTx.expires_at <= new Date()
      ) {
        await settlePendingPaymentTx(existingByTx.id, {
          status: "expired",
          mxpayStatus: "EXPIRED",
        });
      }
      throw Err.validation(
        "This payment link has expired. Please start a new deposit.",
      );
    }
  }

  if (!settings.automaticDepositEnabled) {
    throw Err.forbidden("Instant UPI deposits are currently disabled.");
  }

  if (resolvedAmount < settings.minDepositRupees) {
    throw Err.validation(
      `Minimum deposit amount is ${formatRupees(settings.minDepositRupees)}`,
    );
  }

  if (resolvedAmount > settings.maxDepositRupees) {
    throw Err.validation(
      `Maximum deposit limit is ${formatRupees(settings.maxDepositRupees)}`,
    );
  }

  if (!parsed.transactionId) {
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const now = new Date();
    const [recentPending] = await db
      .select()
      .from(paymentsTable)
      .where(
        and(
          eq(paymentsTable.auth_id, caller.id),
          eq(paymentsTable.status, "pending"),
          eq(paymentsTable.amount, resolvedAmount),
          gte(paymentsTable.created_at, twoMinutesAgo),
        ),
      )
      .orderBy(desc(paymentsTable.created_at))
      .limit(1);

    if (
      recentPending &&
      recentPending.payment_url &&
      (!recentPending.expires_at || recentPending.expires_at > now)
    ) {
      return mapCreateOrderResult(recentPending);
    }
  }

  const baseUrl = resolveAppBaseUrl(input.appOrigin);
  const callbackUrl = `${baseUrl}/api/webhooks/mxpay`;
  const redirectUrl = `${baseUrl}/funds?deposit=success`;
  const phone = userRow.phone.replace(/\D/g, "").slice(-10) || "9999999999";
  const remark = `RK-${caller.id.slice(0, 8)}`;

  const mxRes = await createMxpayOrder({
    amountRupees: resolvedAmount,
    callbackUrl,
    redirectUrl,
    customerMobile: phone,
    remark1: remark,
  });

  if (!mxRes.status || !mxRes.data) {
    throw Err.internal(mxRes.message || "Failed to create MXPay payment order");
  }

  const mx = mxRes.data;
  const expiresAt = parseOptionalDate(mx.expires_at);

  try {
    const createdPayment = await withTransaction(async (tx) => {
      await lockAndVerifyWalletForDelta(tx, caller.id, 0);

      let txId = parsed.transactionId ?? null;
      if (txId) {
        await tx
          .update(transactionsTable)
          .set({
            note: `Auto deposit via MXPay (${mx.order_id})`,
            system_note: `mxpay_order_id:${mx.order_id}`,
            is_automatic: true,
            updated_at: new Date(),
          })
          .where(
            and(
              eq(transactionsTable.id, txId),
              eq(transactionsTable.auth_id, caller.id),
            ),
          );
      } else {
        const [insertedTx] = await tx
          .insert(transactionsTable)
          .values({
            auth_id: caller.id,
            amount: resolvedAmount,
            kind: "deposit",
            status: "pending",
            note: `Auto deposit via MXPay (${mx.order_id})`,
            system_note: `mxpay_order_id:${mx.order_id}`,
            ref_id: null,
            is_automatic: true,
          })
          .returning({ id: transactionsTable.id });

        if (!insertedTx) {
          throw Err.internal("Failed to create deposit transaction");
        }
        txId = insertedTx.id;
      }

      const [insertedPayment] = await tx
        .insert(paymentsTable)
        .values({
          auth_id: caller.id,
          transaction_id: txId,
          gateway_order_id: mx.order_id,
          link_token: mx.link_token,
          payment_url: mx.payment_url,
          provider: mx.provider,
          merchant_account_id: mx.merchant_account_id,
          account_label: mx.account_label,
          template: mx.template,
          amount: resolvedAmount,
          currency: "INR",
          status: "pending",
          mxpay_status: "PENDING",
          expires_at: expiresAt,
          remark,
          customer_mobile: phone,
          metadata: {},
        })
        .returning();

      if (!insertedPayment) {
        throw Err.internal("Failed to save payment record");
      }

      return insertedPayment;
    });

    return mapCreateOrderResult(createdPayment);
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function checkUserPaymentStatus(
  caller: AuthUser,
  input: CheckPaymentStatusInput,
): Promise<PaymentStatusResult> {
  const parsed = checkPaymentStatusSchema.parse(input);
  const ownerFilter = eq(paymentsTable.auth_id, caller.id);

  const matchFilter = parsed.paymentId
    ? eq(paymentsTable.id, parsed.paymentId)
    : eq(paymentsTable.transaction_id, parsed.transactionId!);

  const [payment] = await db
    .select()
    .from(paymentsTable)
    .where(and(matchFilter, ownerFilter))
    .orderBy(desc(paymentsTable.created_at))
    .limit(1);

  if (!payment) {
    throw Err.notFound("Payment not found");
  }

  if (parsed.action === "cancel") {
    if (payment.status === "pending") {
      const cancelled = await settlePendingPaymentTx(payment.id, {
        status: "failed",
        mxpayStatus: "CANCELLED",
        errorDescription: "Cancelled by user",
      });
      if (cancelled) {
        return toStatusResult(cancelled);
      }
      const [latest] = await db
        .select()
        .from(paymentsTable)
        .where(eq(paymentsTable.id, payment.id))
        .limit(1);
      return latest ? toStatusResult(latest) : toStatusResult(payment);
    }
    return toStatusResult(payment);
  }

  return evaluateAndSyncPendingPayment(payment, "poll");
}

export async function handleMxpayWebhook(orderId: string): Promise<{
  received: boolean;
  status?: PaymentStatus;
  note?: string;
}> {
  const trimmedOrderId = orderId.trim();
  if (!trimmedOrderId) {
    return { received: true, note: "order_id missing" };
  }

  const [payment] = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.gateway_order_id, trimmedOrderId))
    .limit(1);

  if (!payment) {
    return { received: true, note: "payment not found" };
  }

  if (payment.status !== "pending") {
    return { received: true, status: payment.status };
  }

  const result = await evaluateAndSyncPendingPayment(payment, "webhook");
  return { received: true, status: result.status };
}

function buildPaymentConditions(params: {
  status?: ListPaymentsInput["status"];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}): SQL[] {
  const conditions: SQL[] = [];

  if (params.status && params.status !== "all") {
    conditions.push(eq(paymentsTable.status, params.status));
  }

  const { fromUtc, toUtc } = istDateToUtcRange(params.dateFrom, params.dateTo);
  if (fromUtc) {
    conditions.push(gte(paymentsTable.created_at, fromUtc));
  }
  if (toUtc) {
    conditions.push(lte(paymentsTable.created_at, toUtc));
  }

  if (params.search?.trim()) {
    const pattern = `%${params.search.trim()}%`;
    const searchClause = or(
      ilike(paymentsTable.gateway_order_id, pattern),
      ilike(paymentsTable.utr, pattern),
      ilike(paymentsTable.gateway_txn_id, pattern),
      ilike(paymentsTable.customer_mobile, pattern),
      ilike(authTable.name, pattern),
      ilike(authTable.phone, pattern),
    );
    if (searchClause) {
      conditions.push(searchClause);
    }
  }

  return conditions;
}

export async function listPaymentsForAdmin(
  caller: AdminActor,
  input: ListPaymentsInput = {},
): Promise<ListAdminPaymentsResult> {
  assertAdmin(caller);
  const parsed = listPaymentsSchema.parse(input);
  const page = parsed.page ?? 1;
  const limit = parsed.limit ?? 25;
  const offset = (page - 1) * limit;

  const conditions = buildPaymentConditions(parsed);
  const scope = await getAdminUserDataScope();
  const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
  if (scopeCond) {
    conditions.push(scopeCond);
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortCol =
    parsed.sortBy === "amount"
      ? paymentsTable.amount
      : parsed.sortBy === "status"
        ? paymentsTable.status
        : paymentsTable.created_at;

  const orderExpr =
    parsed.sortDirection === "asc" ? asc(sortCol) : desc(sortCol);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        payment: paymentsTable,
        user: {
          id: authTable.id,
          name: authTable.name,
          phone: authTable.phone,
          user_type: authTable.user_type,
          is_active: authTable.is_active,
        },
      })
      .from(paymentsTable)
      .leftJoin(authTable, eq(paymentsTable.auth_id, authTable.id))
      .where(whereClause)
      .orderBy(orderExpr, desc(paymentsTable.id))
      .limit(limit)
      .offset(offset),
    db
      .select({ total: count() })
      .from(paymentsTable)
      .leftJoin(authTable, eq(paymentsTable.auth_id, authTable.id))
      .where(whereClause),
  ]);

  return {
    payments: rows.map((row) =>
      mapAdminPaymentRow(row.payment, mapUserSummary(row.user)),
    ),
    total: Number(totalRows[0]?.total ?? 0),
  };
}

export async function getPaymentStatsForAdmin(
  caller: AdminActor,
  input: PaymentStatsParamsInput = {},
): Promise<AdminPaymentStats> {
  assertAdmin(caller);
  const parsed = paymentStatsParamsSchema.parse(input);
  const conditions = buildPaymentConditions({
    dateFrom: parsed.dateFrom,
    dateTo: parsed.dateTo,
  });

  const scope = await getAdminUserDataScope();
  const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
  if (scopeCond) {
    conditions.push(scopeCond);
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [row] = await db
    .select({
      totalCount: count(),
      capturedCount: sql<number>`COUNT(*) FILTER (WHERE ${paymentsTable.status} = 'captured')`,
      pendingCount: sql<number>`COUNT(*) FILTER (WHERE ${paymentsTable.status} = 'pending')`,
      failedCount: sql<number>`COUNT(*) FILTER (WHERE ${paymentsTable.status} = 'failed')`,
      expiredCount: sql<number>`COUNT(*) FILTER (WHERE ${paymentsTable.status} = 'expired')`,
      totalVolumeRupees: sql<number>`COALESCE(SUM(${paymentsTable.amount}), 0)`,
      capturedVolumeRupees: sql<number>`COALESCE(SUM(${paymentsTable.amount}) FILTER (WHERE ${paymentsTable.status} = 'captured'), 0)`,
    })
    .from(paymentsTable)
    .leftJoin(authTable, eq(paymentsTable.auth_id, authTable.id))
    .where(whereClause);

  const totalCount = Number(row?.totalCount ?? 0);
  const capturedCount = Number(row?.capturedCount ?? 0);
  const successRate =
    totalCount > 0 ? Math.round((capturedCount / totalCount) * 100) : 0;

  return {
    totalCount,
    capturedCount,
    pendingCount: Number(row?.pendingCount ?? 0),
    failedCount: Number(row?.failedCount ?? 0),
    expiredCount: Number(row?.expiredCount ?? 0),
    totalVolumeRupees: Number(row?.totalVolumeRupees ?? 0),
    capturedVolumeRupees: Number(row?.capturedVolumeRupees ?? 0),
    successRate,
  };
}

export async function getPaymentByIdForAdmin(
  caller: AdminActor,
  paymentId: string,
): Promise<AdminPaymentItem> {
  assertAdmin(caller);
  const parsed = paymentIdSchema.parse({ id: paymentId });

  const [row] = await db
    .select({
      payment: paymentsTable,
      user: {
        id: authTable.id,
        name: authTable.name,
        phone: authTable.phone,
        user_type: authTable.user_type,
        is_active: authTable.is_active,
      },
    })
    .from(paymentsTable)
    .leftJoin(authTable, eq(paymentsTable.auth_id, authTable.id))
    .where(eq(paymentsTable.id, parsed.id))
    .limit(1);

  if (!row) {
    throw Err.notFound("Payment record not found");
  }

  return mapAdminPaymentRow(row.payment, mapUserSummary(row.user));
}

export async function verifyPaymentByAdmin(
  caller: AdminActor,
  paymentId: string,
): Promise<PaymentStatusResult> {
  assertAdmin(caller);
  const parsed = paymentIdSchema.parse({ id: paymentId });

  const [payment] = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.id, parsed.id))
    .limit(1);

  if (!payment) {
    throw Err.notFound("Payment record not found");
  }

  return evaluateAndSyncPendingPayment(payment, "admin_verify");
}

export async function cancelPaymentByAdmin(
  caller: AdminActor,
  paymentId: string,
): Promise<PaymentStatusResult> {
  assertAdmin(caller);
  const parsed = paymentIdSchema.parse({ id: paymentId });

  const [payment] = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.id, parsed.id))
    .limit(1);

  if (!payment) {
    throw Err.notFound("Payment record not found");
  }

  if (payment.status !== "pending") {
    return toStatusResult(payment);
  }

  const cancelled = await settlePendingPaymentTx(payment.id, {
    status: "failed",
    mxpayStatus: "CANCELLED",
    errorDescription: "Marked failed by admin",
  });

  if (cancelled) {
    return toStatusResult(cancelled);
  }

  const [latest] = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.id, payment.id))
    .limit(1);
  return latest ? toStatusResult(latest) : toStatusResult(payment);
}
