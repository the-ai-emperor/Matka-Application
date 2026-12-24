import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type { WalletStatus } from "@repo/auth/types";
import type {
  CreatePayoutMethodInput,
  InitiateAutomaticDepositInput,
  ListTransactionsInput,
  RequestManualDepositInput,
  RequestManualWithdrawalInput,
} from "@repo/transactions/schemas";
import type {
  ListTransactionsResult,
  PayoutMethod,
  Transaction,
  UserFundsSettings,
} from "@repo/transactions/types";
import { apiRequest, toActionOutcome } from "@/lib/api-client";

export interface FundsSummaryResponse {
  isAccountActive: boolean;
  walletBalance: number;
  walletStatus: WalletStatus;
  isWithdrawalEnabled: boolean;
  hasDeposited: boolean;
  hasPlayedBet: boolean;
  payoutMethods: PayoutMethod[];
  settings: UserFundsSettings;
}

export interface FundsMutationResponse {
  transaction: Transaction;
  walletBalance: number;
  walletStatus: WalletStatus;
  isWithdrawalEnabled: boolean;
}

export function getFundsSummaryAction(): Promise<
  SafeActionOutcome<FundsSummaryResponse>
> {
  return toActionOutcome(() =>
    apiRequest<FundsSummaryResponse>("/api/v1/funds/summary", { auth: true }),
  );
}

export function listUserTransactionsAction(
  input: Omit<ListTransactionsInput, "authId">,
): Promise<SafeActionOutcome<ListTransactionsResult>> {
  return toActionOutcome(() =>
    apiRequest<ListTransactionsResult>("/api/v1/funds/transactions/list", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function requestManualDepositAction(
  input: RequestManualDepositInput,
): Promise<SafeActionOutcome<FundsMutationResponse>> {
  return toActionOutcome(() =>
    apiRequest<FundsMutationResponse>("/api/v1/funds/deposits/manual", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function initiateAutomaticDepositAction(
  input: InitiateAutomaticDepositInput,
): Promise<SafeActionOutcome<FundsMutationResponse>> {
  return toActionOutcome(() =>
    apiRequest<FundsMutationResponse>("/api/v1/funds/deposits/automatic", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function requestManualWithdrawalAction(
  input: RequestManualWithdrawalInput,
): Promise<SafeActionOutcome<FundsMutationResponse>> {
  return toActionOutcome(() =>
    apiRequest<FundsMutationResponse>("/api/v1/funds/withdrawals", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function createPayoutMethodAction(
  input: CreatePayoutMethodInput,
): Promise<SafeActionOutcome<PayoutMethod>> {
  return toActionOutcome(() =>
    apiRequest<PayoutMethod>("/api/v1/funds/payout-methods", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function deletePayoutMethodAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ readonly deleted: true }>> {
  return toActionOutcome(() =>
    apiRequest<{ readonly deleted: true }>(
      `/api/v1/funds/payout-methods/${encodeURIComponent(input.id)}`,
      {
        method: "DELETE",
        auth: true,
      },
    ),
  );
}
