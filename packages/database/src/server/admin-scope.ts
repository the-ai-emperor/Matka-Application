import "server-only";
import { and, eq, isNull, ne, sql, type Column, type SQL } from "drizzle-orm";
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

/**
 * Builds the Drizzle filter for `auth.user_type` matching the admin data scope.
 * Uses `<> 'demo'` when `scope === 'user'` so both standard `'user'` rows and
 * pre-migration `'admin'` rows remain visible while `'demo'` accounts stay excluded.
 */
export function buildAdminUserScopeCondition(
  userTypeCol: Column,
  scope: AdminUserDataScope,
): SQL | undefined {
  if (scope === "both") return undefined;
  if (scope === "demo") return eq(userTypeCol, "demo");
  return ne(userTypeCol, "demo");
}

/**
 * Raw SQL fragment (`AND <alias>.user_type ...`) matching `buildAdminUserScopeCondition`.
 */
export function buildAdminUserScopeSql(
  scope: AdminUserDataScope,
  tableAlias = "a",
): SQL {
  if (scope === "both") return sql``;
  const col = sql.raw(`${tableAlias}.user_type`);
  if (scope === "demo") return sql`AND ${col} = 'demo'`;
  return sql`AND ${col} <> 'demo'`;
}
