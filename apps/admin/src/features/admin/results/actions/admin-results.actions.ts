import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  DeclareMarketResultInput,
  PreviewMarketResultInput,
  ResultDetailsInput,
} from "@repo/markets/schemas";
import type {
  DeclareResultResponse,
  DeleteResultResponse,
  MarketResult,
  PreviewResultResponse,
  ResultDetailsResponse,
  ResultsListDateSummary,
} from "@repo/markets/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function getResultsByDateAction(input: {
  resultDate: string;
}): Promise<SafeActionOutcome<MarketResult[]>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<MarketResult[]>("/api/v1/admin/results/by-date", {
      method: "POST",
      body: input,
    }),
  );
}

export function getResultForMarketAction(input: {
  marketId: string;
  resultDate: string;
}): Promise<SafeActionOutcome<MarketResult | null>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<MarketResult | null>("/api/v1/admin/results/for-market", {
      method: "POST",
      body: input,
    }),
  );
}

export function getResultByIdAction(input: {
  resultId: string;
}): Promise<SafeActionOutcome<MarketResult>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<MarketResult>("/api/v1/admin/results/by-id", {
      method: "POST",
      body: input,
    }),
  );
}

export function getResultsListDateSummaryAction(input: {
  resultDate: string;
}): Promise<SafeActionOutcome<ResultsListDateSummary>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ResultsListDateSummary>(
      "/api/v1/admin/results/list-summary",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}

export function previewMarketResultAction(
  input: PreviewMarketResultInput,
): Promise<SafeActionOutcome<PreviewResultResponse>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<PreviewResultResponse>("/api/v1/admin/results/preview", {
      method: "POST",
      body: input,
    }),
  );
}

export function getResultDetailsAction(
  input: ResultDetailsInput,
): Promise<SafeActionOutcome<ResultDetailsResponse>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ResultDetailsResponse>("/api/v1/admin/results/details", {
      method: "POST",
      body: input,
    }),
  );
}

export function declareMarketResultAction(
  input: DeclareMarketResultInput,
): Promise<SafeActionOutcome<DeclareResultResponse>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<DeclareResultResponse>("/api/v1/admin/results/declare", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteMarketResultAction(input: {
  resultId: string;
}): Promise<SafeActionOutcome<DeleteResultResponse>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<DeleteResultResponse>("/api/v1/admin/results/delete", {
      method: "POST",
      body: input,
    }),
  );
}
