import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  CreateMarketHolidayInput,
  CreateMarketInput,
  MarketDashboardSummaryInput,
  UpdateMarketInput,
} from "@repo/markets/schemas";
import type {
  AdminMarketsData,
  Market,
  MarketDashboardSummary,
  MarketHoliday,
} from "@repo/markets/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listMarketsAction(): Promise<
  SafeActionOutcome<AdminMarketsData>
> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminMarketsData>("/api/v1/admin/markets/list", {
      method: "POST",
      body: {},
    }),
  );
}

export function createMarketAction(
  input: CreateMarketInput,
): Promise<SafeActionOutcome<Market>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<Market>("/api/v1/admin/markets/create", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateMarketAction(
  input: UpdateMarketInput,
): Promise<SafeActionOutcome<Market>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<Market>("/api/v1/admin/markets/update", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteMarketAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ readonly deleted: true }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ readonly deleted: true }>(
      "/api/v1/admin/markets/delete",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}

export function createMarketHolidayAction(
  input: CreateMarketHolidayInput,
): Promise<SafeActionOutcome<MarketHoliday>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<MarketHoliday>("/api/v1/admin/markets/holidays/create", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteMarketHolidayAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ readonly deleted: true }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ readonly deleted: true }>(
      "/api/v1/admin/markets/holidays/delete",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}

export function getMarketDashboardSummaryAction(
  input: MarketDashboardSummaryInput,
): Promise<SafeActionOutcome<MarketDashboardSummary>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<MarketDashboardSummary>(
      "/api/v1/admin/markets/dashboard-summary",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}
