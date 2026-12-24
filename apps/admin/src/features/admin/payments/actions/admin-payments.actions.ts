import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  ListPaymentsInput,
  PaymentStatsParamsInput,
} from "@repo/transactions/schemas";
import type {
  AdminPaymentItem,
  AdminPaymentStats,
  ListAdminPaymentsResult,
} from "@repo/transactions/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listPaymentsAction(
  input: ListPaymentsInput,
): Promise<SafeActionOutcome<ListAdminPaymentsResult>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ListAdminPaymentsResult>("/api/v1/admin/payments/list", {
      method: "POST",
      body: input,
    }),
  );
}

export function getPaymentStatsAction(
  input: PaymentStatsParamsInput,
): Promise<SafeActionOutcome<AdminPaymentStats>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminPaymentStats>("/api/v1/admin/payments/stats", {
      method: "POST",
      body: input,
    }),
  );
}

export function getPaymentDetailAction(input: {
  id: string;
}): Promise<SafeActionOutcome<AdminPaymentItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminPaymentItem>("/api/v1/admin/payments/detail", {
      method: "POST",
      body: input,
    }),
  );
}

export function verifyPaymentStatusAction(input: {
  id: string;
}): Promise<SafeActionOutcome<AdminPaymentItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminPaymentItem>("/api/v1/admin/payments/verify", {
      method: "POST",
      body: input,
    }),
  );
}

export function cancelPaymentAction(input: {
  id: string;
}): Promise<SafeActionOutcome<AdminPaymentItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminPaymentItem>("/api/v1/admin/payments/cancel", {
      method: "POST",
      body: input,
    }),
  );
}
