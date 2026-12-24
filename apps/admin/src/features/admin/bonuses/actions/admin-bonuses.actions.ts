import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  AdminBonusStatsInput,
  CreateBonusInput,
  ListBonusClaimsInput,
  ToggleBonusActiveInput,
  ToggleBonusFeaturedInput,
  UpdateBonusInput,
} from "@repo/bonuses/schemas";
import type {
  AdminBonusStats,
  BonusClaimItem,
  BonusItem,
} from "@repo/bonuses/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listAdminBonusesAction(): Promise<
  SafeActionOutcome<BonusItem[]>
> {
  return toAdminActionOutcome(() =>
    adminApiRequest<BonusItem[]>("/api/v1/admin/bonuses/list", {
      method: "POST",
      body: {},
    }),
  );
}

export function getAdminBonusStatsAction(
  input: AdminBonusStatsInput,
): Promise<SafeActionOutcome<AdminBonusStats>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminBonusStats>("/api/v1/admin/bonuses/stats", {
      method: "POST",
      body: input,
    }),
  );
}

export function getAdminBonusByIdAction(input: {
  id: string;
}): Promise<SafeActionOutcome<BonusItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<BonusItem>("/api/v1/admin/bonuses/by-id", {
      method: "POST",
      body: input,
    }),
  );
}

export function listBonusClaimsAction(
  input: ListBonusClaimsInput,
): Promise<SafeActionOutcome<BonusClaimItem[]>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<BonusClaimItem[]>("/api/v1/admin/bonuses/claims/list", {
      method: "POST",
      body: input,
    }),
  );
}

export function createBonusAction(
  input: CreateBonusInput,
): Promise<SafeActionOutcome<BonusItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<BonusItem>("/api/v1/admin/bonuses/create", {
      method: "POST",
      body: input,
    }),
  );
}

export function updateBonusAction(
  input: UpdateBonusInput,
): Promise<SafeActionOutcome<BonusItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<BonusItem>("/api/v1/admin/bonuses/update", {
      method: "POST",
      body: input,
    }),
  );
}

export function toggleBonusActiveAction(
  input: ToggleBonusActiveInput,
): Promise<SafeActionOutcome<BonusItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<BonusItem>("/api/v1/admin/bonuses/toggle-active", {
      method: "POST",
      body: input,
    }),
  );
}

export function toggleBonusFeaturedAction(
  input: ToggleBonusFeaturedInput,
): Promise<SafeActionOutcome<BonusItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<BonusItem>("/api/v1/admin/bonuses/toggle-featured", {
      method: "POST",
      body: input,
    }),
  );
}

export function deleteBonusAction(input: {
  id: string;
}): Promise<SafeActionOutcome<{ readonly deleted: true }>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<{ readonly deleted: true }>(
      "/api/v1/admin/bonuses/delete",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}
