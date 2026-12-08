import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { appSettingsTable } from "../schema/settings/app_settings/app_settings.table";
import { db } from "./client";

export type AdminUserDataScope = "user" | "demo" | "both";

export const ADMIN_USER_DATA_SCOPE_SLUG = "admin_user_data_scope";

export function parseAdminUserDataScope(
  raw?: string | null,
): AdminUserDataScope {
  const val = (raw ?? "").trim().toLowerCase();
  if (val === "demo" || val === "both" || val === "user") {
    return val;
  }
  return "user";
}

export async function getAdminUserDataScope(): Promise<AdminUserDataScope> {
  const [row] = await db
    .select({ value: appSettingsTable.value })
    .from(appSettingsTable)
    .where(
      and(
        eq(appSettingsTable.setting_slug, ADMIN_USER_DATA_SCOPE_SLUG),
        isNull(appSettingsTable.auth_id),
      ),
    )
    .limit(1);

  return parseAdminUserDataScope(row?.value);
}

