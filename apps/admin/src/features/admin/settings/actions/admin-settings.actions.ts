import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type {
  ListSettingsInput,
  ResetSettingInput,
  ResolvedSettingItem,
  ToggleSettingBookmarkInput,
  UpsertSettingInput,
} from "@repo/settings/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listSettingsAction(
  input: ListSettingsInput = {},
): Promise<SafeActionOutcome<ResolvedSettingItem[]>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ResolvedSettingItem[]>("/api/v1/admin/settings/list", {
      method: "POST",
      body: input,
    }),
  );
}

export function upsertSettingAction(
  input: UpsertSettingInput,
): Promise<SafeActionOutcome<ResolvedSettingItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ResolvedSettingItem>("/api/v1/admin/settings/upsert", {
      method: "POST",
      body: input,
    }),
  );
}

export function resetSettingAction(
  input: ResetSettingInput,
): Promise<SafeActionOutcome<ResolvedSettingItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ResolvedSettingItem>("/api/v1/admin/settings/reset", {
      method: "POST",
      body: input,
    }),
  );
}

export function toggleSettingBookmarkAction(
  input: ToggleSettingBookmarkInput,
): Promise<SafeActionOutcome<ResolvedSettingItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<ResolvedSettingItem>(
      "/api/v1/admin/settings/toggle-bookmark",
      {
        method: "POST",
        body: input,
      },
    ),
  );
}
