import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type { ListBetsInput, PlaceBetsInput } from "@repo/markets/schemas";
import type { ListBetsResult, PlaceBetsResult } from "@repo/markets/types";
import { apiRequest, toActionOutcome } from "@/lib/api-client";

export function placeMarketBetsAction(
  input: PlaceBetsInput,
): Promise<SafeActionOutcome<PlaceBetsResult>> {
  return toActionOutcome(() =>
    apiRequest<PlaceBetsResult>("/api/v1/bets", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}

export function listUserBetsAction(
  input: Omit<ListBetsInput, "authId">,
): Promise<SafeActionOutcome<ListBetsResult>> {
  return toActionOutcome(() =>
    apiRequest<ListBetsResult>("/api/v1/bets/list", {
      method: "POST",
      body: input,
      auth: true,
    }),
  );
}
