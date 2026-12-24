import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  CreateGameRateInput,
  ListGameRatesInput,
  UpdateGameRateInput,
} from "@repo/markets/schemas";
import type { AdminGameRatesData, GameRate } from "@repo/markets/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listGameRatesAction(
  input: ListGameRatesInput = {},
): Promise<SafeActionOutcome<AdminGameRatesData>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminGameRatesData>("/api/v1/admin/game-rates/list", {
      method: "POST",
      body: input,
    }),
  );
}

export function getGameRateDetailsAction(input: {
  id: string;
}): Promise<SafeActionOutcome<GameRate | null>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<GameRate | null>("/api/v1/admin/game-rates/get", {
      method: "POST",
      body: input,
    }),
  );
}

export function createGameRateAction(
  input: CreateGameRateInput,
): Promise<SafeActionOutcome<GameRate>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<GameRate>("/api/v1/admin/game-rates/create", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateGameRateAction(
  input: UpdateGameRateInput,
): Promise<SafeActionOutcome<GameRate>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<GameRate>("/api/v1/admin/game-rates/update", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteGameRateAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ readonly deleted: true }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ readonly deleted: true }>(
      "/api/v1/admin/game-rates/delete",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}
