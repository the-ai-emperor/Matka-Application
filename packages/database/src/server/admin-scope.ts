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

const ADMIN_SCOPE_CACHE_TTL_MS = 30_000;
let cachedScope: { value: AdminUserDataScope; expiresAt: number } | null = null;
let inFlightScope: Promise<AdminUserDataScope> | null = null;

export function invalidateAdminUserDataScopeCache(): void {
  cachedScope = null;
}

export async function getAdminUserDataScope(): Promise<AdminUserDataScope> {
  const now = Date.now();
  if (cachedScope && cachedScope.expiresAt > now) {
    return cachedScope.value;
  }
  if (inFlightScope) {
    return inFlightScope;
  }

  inFlightScope = db
    .select({ value: appSettingsTable.value })
    .from(appSettingsTable)
    .where(
      and(
        eq(appSettingsTable.setting_slug, ADMIN_USER_DATA_SCOPE_SLUG),
        isNull(appSettingsTable.auth_id),
      ),
    )
    .limit(1)
    .then(([row]) => {
      const value = parseAdminUserDataScope(row?.value);
      cachedScope = { value, expiresAt: Date.now() + ADMIN_SCOPE_CACHE_TTL_MS };
      return value;
    })
    .finally(() => {
      inFlightScope = null;
    });

  return inFlightScope;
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
