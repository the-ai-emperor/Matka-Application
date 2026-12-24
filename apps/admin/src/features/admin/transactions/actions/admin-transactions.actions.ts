import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  AdminWalletAdjustmentInput,
  ListTransactionsInput,
  TransactionStatsParamsInput,
  UpdateTransactionDetailsInput,
  UpdateTransactionStatusInput,
} from "@repo/transactions/schemas";
import type {
  ListTransactionsResult,
  Transaction,
  TransactionStats,
} from "@repo/transactions/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listTransactionsAction(
  input: ListTransactionsInput,
): Promise<SafeActionOutcome<ListTransactionsResult>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ListTransactionsResult>(
      "/api/v1/admin/transactions/list",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}

export function getTransactionStatsAction(
  input: TransactionStatsParamsInput,
): Promise<SafeActionOutcome<TransactionStats>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<TransactionStats>("/api/v1/admin/transactions/stats", {
      method: "POST",
      body: input,
    }),
  );
}

export function getTransactionDetailAction(input: {
  id: string;
}): Promise<SafeActionOutcome<Transaction>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<Transaction>("/api/v1/admin/transactions/detail", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateTransactionStatusAction(
  input: UpdateTransactionStatusInput,
): Promise<SafeActionOutcome<Transaction>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<Transaction>("/api/v1/admin/transactions/update-status", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateTransactionDetailsAction(
  input: UpdateTransactionDetailsInput,
): Promise<SafeActionOutcome<Transaction>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<Transaction>("/api/v1/admin/transactions/update", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteTransactionAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ readonly deleted: true }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ readonly deleted: true }>(
      "/api/v1/admin/transactions/delete",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}

export function adjustUserWalletFundsAction(
  input: AdminWalletAdjustmentInput,
): Promise<SafeActionOutcome<{ transaction: Transaction; balance: number }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ transaction: Transaction; balance: number }>(
      "/api/v1/admin/transactions/adjust-wallet",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}
