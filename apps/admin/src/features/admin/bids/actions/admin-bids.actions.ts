import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  BidsOverviewInput,
  ListBetsInput,
  UpdateBetInput,
} from "@repo/markets/schemas";
import type {
  AdminBidsOverviewData,
  ListBetsResult,
  MarketBetWithDetails,
} from "@repo/markets/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listAdminBetsAction(
  input: ListBetsInput,
): Promise<SafeActionOutcome<ListBetsResult>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ListBetsResult>("/api/v1/admin/bids/list", {
      method: "POST",
      body: input,
    }),
  );
}

export function getAdminBidsOverviewAction(
  input: BidsOverviewInput,
): Promise<SafeActionOutcome<AdminBidsOverviewData>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminBidsOverviewData>("/api/v1/admin/bids/overview", {
      method: "POST",
      body: input,
    }),
  );
}

export function getAdminBetByIdAction(input: {
  id: string;
}): Promise<SafeActionOutcome<MarketBetWithDetails>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<MarketBetWithDetails>("/api/v1/admin/bids/get", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateAdminBetAction(
  input: UpdateBetInput,
): Promise<SafeActionOutcome<MarketBetWithDetails>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<MarketBetWithDetails>("/api/v1/admin/bids/update", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteAdminBetAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ id: string }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ id: string }>("/api/v1/admin/bids/delete", {
      method: "POST",
      body: input,
    }),
  );
}
