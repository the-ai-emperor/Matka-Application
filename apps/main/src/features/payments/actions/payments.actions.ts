import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  CheckPaymentStatusInput,
  CreateDepositOrderInput,
} from "@repo/transactions/schemas";
import type {
  CreateDepositOrderResult,
  PaymentStatusResult,
  Transaction,
} from "@repo/transactions/types";
import { apiRequest, toActionOutcome } from "@/lib/api-client";

export function getPaymentSessionAction(input: {
  id: string;
}): Promise<SafeActionOutcome<Transaction>> {
  return toActionOutcome(() =>
    apiRequest<Transaction>(
      `/api/v1/payments/${encodeURIComponent(input.id)}`,
      { auth: true },
    ),
  );
}

export function createDepositOrderAction(
  input: CreateDepositOrderInput,
): Promise<SafeActionOutcome<CreateDepositOrderResult>> {
  return toActionOutcome(() =>
    apiRequest<CreateDepositOrderResult>("/api/v1/payments/orders", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function checkPaymentStatusAction(
  input: CheckPaymentStatusInput,
): Promise<SafeActionOutcome<PaymentStatusResult>> {
  return toActionOutcome(() =>
    apiRequest<PaymentStatusResult>("/api/v1/payments/status", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}
