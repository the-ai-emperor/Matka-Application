import "server-only";
import { and, eq, inArray, isNotNull, isNull, or } from "drizzle-orm";
import type { AdminActor } from "@repo/auth/types";
import { Err } from "@repo/core/errors";
import { db } from "@repo/database/server";
import {
  appSettingsTable,
  type AppSettingRow,
} from "@repo/database/schema/settings/app_settings/app_settings.table";
import {
  getPreconfiguredSetting,
  PRECONFIGURED_SETTINGS,
  type PreconfiguredSettingDefinition,
} from "../registry";
import {
  buildLiveUsersPrediction,
  createEmptyLiveUsersSchedule,
  liveUsersScheduleSchema,
  normalizeLiveUsersSchedule,
  type LiveUsersPrediction,
  type LiveUsersScheduleConfig,
} from "../live-users";
import { withdrawalTimeWindowSchema } from "../withdrawal-time";
import {
  listSettingsSchema,
  resetSettingSchema,
  toggleSettingBookmarkSchema,
  upsertSettingSchema,
} from "../schemas";
import type {
  ListSettingsInput,
  ResetSettingInput,
  ResolvedSettingItem,
  SettingParsedValue,
  ToggleSettingBookmarkInput,
  UpsertSettingInput,
} from "../types";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

function parseSettingValue(
  rawVal: string | null | undefined,
  type: string,
  defaultVal: SettingParsedValue,
): SettingParsedValue {
  if (rawVal === undefined || rawVal === null) return defaultVal;
  if (type === "number") {
    const num = Number(rawVal);
    return Number.isFinite(num) ? num : defaultVal;
  }
  if (type === "boolean") {
    return rawVal === "true" || rawVal === "1";
  }
  if (type === "json") {
    try {
      return typeof rawVal === "object"
        ? (rawVal as Record<string, unknown>)
        : (JSON.parse(rawVal) as Record<string, unknown>);
    } catch {
      return typeof defaultVal === "object" ? defaultVal : {};
    }
  }
  return String(rawVal);
}

function toDefaultSettingItem(
  def: PreconfiguredSettingDefinition,
): ResolvedSettingItem {
  const rawValue = String(def.defaultValue);
  return {
    slug: def.slug,
    label: def.label,
    description: def.description,
    useCase: def.useCase,
    value: parseSettingValue(rawValue, def.valueType, def.defaultValue),
    rawValue,
    valueType: def.valueType,
    category: def.category,
    isPublic: def.isPublic,
    isBookmarked: false,
    isOverridden: false,
  };
}

function toResolvedSettingItem(
  def: PreconfiguredSettingDefinition,
  dbRow: AppSettingRow | undefined,
): ResolvedSettingItem {
  if (!dbRow) {
    return toDefaultSettingItem(def);
  }

  const rawValue = dbRow.value;
  return {
    slug: def.slug,
    label: dbRow.label || def.label,
    description: dbRow.description || def.description,
    useCase: def.useCase,
    value: parseSettingValue(rawValue, def.valueType, def.defaultValue),
    rawValue,
    valueType: def.valueType,
    category: def.category,
    isPublic: def.isPublic,
    isBookmarked: dbRow.is_bookmarked,
    isOverridden: rawValue !== String(def.defaultValue),
    recordId: dbRow.id,
    authId: dbRow.auth_id,
    updatedAt: dbRow.updated_at.toISOString(),
  };
}

function resolveRows(
  rows: AppSettingRow[],
  targetAuthId?: string | null,
): ResolvedSettingItem[] {
  const dbMap = new Map<string, AppSettingRow>();

  for (const row of rows) {
    if (row.auth_id && row.auth_id === targetAuthId) {
      dbMap.set(row.setting_slug, row);
    } else if (!dbMap.has(row.setting_slug)) {
      dbMap.set(row.setting_slug, row);
    }
  }

  const customRows: ResolvedSettingItem[] = [];
  const preconfiguredSlugs = new Set(PRECONFIGURED_SETTINGS.map((s) => s.slug));
  for (const row of rows) {
    if (preconfiguredSlugs.has(row.setting_slug)) continue;
    if (row.auth_id && row.auth_id !== targetAuthId) continue;
    customRows.push({
      slug: row.setting_slug,
      label: row.label || row.setting_slug,
      description: row.description || "",
      value: parseSettingValue(row.value, row.value_type, row.value),
      rawValue: row.value,
      valueType: row.value_type as ResolvedSettingItem["valueType"],
      category: row.category as ResolvedSettingItem["category"],
      isPublic: row.is_public,
      isBookmarked: row.is_bookmarked,
      isOverridden: true,
      recordId: row.id,
      authId: row.auth_id,
      updatedAt: row.updated_at.toISOString(),
    });
  }

  return [
    ...PRECONFIGURED_SETTINGS.map((def) =>
      toResolvedSettingItem(def, dbMap.get(def.slug)),
    ),
    ...customRows,
  ];
}

export async function getAuthWhatsAppSupportUrl(): Promise<string | undefined> {
  const rows = await db
    .select({
      slug: appSettingsTable.setting_slug,
      value: appSettingsTable.value,
    })
    .from(appSettingsTable)
    .where(
      and(
        isNull(appSettingsTable.auth_id),
        inArray(appSettingsTable.setting_slug, [
          "whatsapp_number",
          "whatsapp_link",
        ]),
      ),
    );

  const map = new Map(rows.map((r) => [r.slug, r.value.trim()]));
  const rawNumber = map.get("whatsapp_number") ?? "";
  const digits = rawNumber.replace(/\D/g, "");

  if (digits.length === 10) {
    return `https://wa.me/91${digits}`;
  }
  if (digits.length > 10) {
    return `https://wa.me/${digits}`;
  }

  const rawLink = map.get("whatsapp_link") ?? "";
  return rawLink || undefined;
}

export async function getPublicSettings(
  targetAuthId?: string | null,
): Promise<ResolvedSettingItem[]> {
  const whereClause = targetAuthId
    ? and(
        eq(appSettingsTable.is_public, true),
        or(
          isNull(appSettingsTable.auth_id),
          eq(appSettingsTable.auth_id, targetAuthId),
        ),
      )
    : and(
        eq(appSettingsTable.is_public, true),
        isNull(appSettingsTable.auth_id),
      );

  const rows = await db.select().from(appSettingsTable).where(whereClause);
  return resolveRows(rows, targetAuthId).filter((item) => item.isPublic);
}

export async function getSupportSettings(): Promise<ResolvedSettingItem[]> {
  const rows = await db
    .select()
    .from(appSettingsTable)
    .where(
      and(
        eq(appSettingsTable.category, "support"),
        isNull(appSettingsTable.auth_id),
      ),
    );
  return resolveRows(rows).filter((item) => item.category === "support");
}

export async function listSettingsForAdmin(
  caller: AdminActor,
  input: ListSettingsInput = {},
): Promise<ResolvedSettingItem[]> {
  assertAdmin(caller);
  const parsed = listSettingsSchema.parse(input);
  const targetAuthId = parsed.authId ?? null;

  const whereClause = targetAuthId
    ? or(
        isNull(appSettingsTable.auth_id),
        eq(appSettingsTable.auth_id, targetAuthId),
      )
    : isNull(appSettingsTable.auth_id);

  const rows = await db.select().from(appSettingsTable).where(whereClause);
  return resolveRows(rows, targetAuthId);
}

export async function upsertSettingByAdmin(
  caller: AdminActor,
  input: UpsertSettingInput,
): Promise<ResolvedSettingItem> {
  assertAdmin(caller);
  const parsed = upsertSettingSchema.parse(input);
  const targetAuthId = parsed.authId ?? null;

  const def = getPreconfiguredSetting(parsed.slug);
  const label = def?.label ?? parsed.slug;
  const description = def?.description ?? "";
  const valueType = def?.valueType ?? "string";
  const category = def?.category ?? "general";
  const isPublic = def?.isPublic ?? true;
  const rawValue =
    typeof parsed.value === "object"
      ? JSON.stringify(parsed.value)
      : String(parsed.value);

  if (
    parsed.slug === "admin_user_data_scope" &&
    rawValue !== "user" &&
    rawValue !== "demo" &&
    rawValue !== "both"
  ) {
    throw Err.validation("Please select Real Users, Demo Users, or Both.");
  }

  if (parsed.slug === "live_users_schedule") {
    let rawSchedule: unknown = parsed.value;
    if (typeof rawSchedule === "string") {
      try {
        rawSchedule = JSON.parse(rawSchedule);
      } catch {
        throw Err.validation("Invalid live users schedule format.");
      }
    }
    const checked = liveUsersScheduleSchema.safeParse(rawSchedule);
    if (!checked.success) {
      throw Err.validation(
        checked.error.issues[0]?.message ||
          "Invalid live users schedule configuration.",
      );
    }
  }

  if (parsed.slug === "withdrawal_time_window") {
    let rawWindow: unknown = parsed.value;
    if (typeof rawWindow === "string") {
      try {
        rawWindow = JSON.parse(rawWindow);
      } catch {
        throw Err.validation("Invalid withdrawal time window format.");
      }
    }
    const checked = withdrawalTimeWindowSchema.safeParse(rawWindow);
    if (!checked.success) {
      throw Err.validation(
        checked.error.issues[0]?.message ||
          "Invalid withdrawal time window configuration.",
      );
    }
  }

  const [saved] = await db
    .insert(appSettingsTable)
    .values({
      setting_slug: parsed.slug,
      label,
      description,
      value: rawValue,
      value_type: valueType,
      category,
      is_public: isPublic,
      auth_id: targetAuthId,
    })
    .onConflictDoUpdate({
      target: targetAuthId
        ? [appSettingsTable.setting_slug, appSettingsTable.auth_id]
        : appSettingsTable.setting_slug,
      targetWhere: targetAuthId
        ? isNotNull(appSettingsTable.auth_id)
        : isNull(appSettingsTable.auth_id),
      set: {
        value: rawValue,
        label,
        description,
        category,
        is_public: isPublic,
        updated_at: new Date(),
      },
    })
    .returning();

  if (def) {
    return toResolvedSettingItem(def, saved);
  }

  return {
    slug: parsed.slug,
    label,
    description,
    value: parseSettingValue(rawValue, valueType, rawValue),
    rawValue,
    valueType,
    category,
    isPublic,
    isBookmarked: saved?.is_bookmarked ?? false,
    isOverridden: true,
    recordId: saved?.id,
    authId: saved?.auth_id ?? targetAuthId,
    updatedAt: saved?.updated_at.toISOString(),
  };
}

export async function resetSettingByAdmin(
  caller: AdminActor,
  input: ResetSettingInput,
): Promise<ResolvedSettingItem> {
  assertAdmin(caller);
  const parsed = resetSettingSchema.parse(input);
  const targetAuthId = parsed.authId ?? null;

  const def = getPreconfiguredSetting(parsed.slug);
  const scopeCond = targetAuthId
    ? eq(appSettingsTable.auth_id, targetAuthId)
    : isNull(appSettingsTable.auth_id);

  const [existing] = await db
    .select()
    .from(appSettingsTable)
    .where(and(eq(appSettingsTable.setting_slug, parsed.slug), scopeCond))
    .limit(1);

  if (existing && existing.is_bookmarked && def) {
    const [updated] = await db
      .update(appSettingsTable)
      .set({
        value: String(def.defaultValue),
        updated_at: new Date(),
      })
      .where(eq(appSettingsTable.id, existing.id))
      .returning();

    return toResolvedSettingItem(def, updated);
  }

  await db
    .delete(appSettingsTable)
    .where(and(eq(appSettingsTable.setting_slug, parsed.slug), scopeCond));

  if (def) {
    return toDefaultSettingItem(def);
  }

  return {
    slug: parsed.slug,
    label: parsed.slug,
    description: "",
    value: "",
    rawValue: "",
    valueType: "string",
    category: "general",
    isPublic: true,
    isBookmarked: false,
    isOverridden: false,
  };
}

export async function toggleSettingBookmarkByAdmin(
  caller: AdminActor,
  input: ToggleSettingBookmarkInput,
): Promise<ResolvedSettingItem> {
  assertAdmin(caller);
  const parsed = toggleSettingBookmarkSchema.parse(input);
  const targetAuthId = parsed.authId ?? null;

  const def = getPreconfiguredSetting(parsed.slug);
  const label = def?.label ?? parsed.slug;
  const description = def?.description ?? "";
  const valueType = def?.valueType ?? "string";
  const category = def?.category ?? "general";
  const isPublic = def?.isPublic ?? true;
  const defaultRaw = def ? String(def.defaultValue) : "";

  const [saved] = await db
    .insert(appSettingsTable)
    .values({
      setting_slug: parsed.slug,
      label,
      description,
      value: defaultRaw,
      value_type: valueType,
      category,
      is_public: isPublic,
      is_bookmarked: parsed.isBookmarked,
      auth_id: targetAuthId,
    })
    .onConflictDoUpdate({
      target: targetAuthId
        ? [appSettingsTable.setting_slug, appSettingsTable.auth_id]
        : appSettingsTable.setting_slug,
      targetWhere: targetAuthId
        ? isNotNull(appSettingsTable.auth_id)
        : isNull(appSettingsTable.auth_id),
      set: {
        is_bookmarked: parsed.isBookmarked,
        updated_at: new Date(),
      },
    })
    .returning();

  if (def) {
    return toResolvedSettingItem(def, saved);
  }

  const rawValue = saved?.value ?? defaultRaw;
  return {
    slug: parsed.slug,
    label: saved?.label || label,
    description: saved?.description || description,
    value: parseSettingValue(rawValue, valueType, rawValue),
    rawValue,
    valueType:
      (saved?.value_type as ResolvedSettingItem["valueType"]) ?? valueType,
    category: (saved?.category as ResolvedSettingItem["category"]) ?? category,
    isPublic: saved?.is_public ?? isPublic,
    isBookmarked: saved?.is_bookmarked ?? parsed.isBookmarked,
    isOverridden: true,
    recordId: saved?.id,
    authId: saved?.auth_id ?? targetAuthId,
    updatedAt: saved?.updated_at.toISOString(),
  };
}

export async function getLiveUsersConfig(): Promise<{
  baseCount: number;
  variance: number;
  schedule: LiveUsersScheduleConfig;
}> {
  const rows = await db
    .select({
      slug: appSettingsTable.setting_slug,
      value: appSettingsTable.value,
    })
    .from(appSettingsTable)
    .where(
      and(
        isNull(appSettingsTable.auth_id),
        inArray(appSettingsTable.setting_slug, [
          "live_online_players_count",
          "live_online_players_variance",
          "live_users_schedule",
        ]),
      ),
    );

  const map = new Map(rows.map((r) => [r.slug, r.value]));
  const rawCount = Number(map.get("live_online_players_count") ?? 1000);
  const rawVariance = Number(map.get("live_online_players_variance") ?? 50);
  const rawSchedule = map.get("live_users_schedule");

  return {
    baseCount: Number.isFinite(rawCount) && rawCount > 0 ? rawCount : 1000,
    variance:
      Number.isFinite(rawVariance) && rawVariance > 0 ? rawVariance : 50,
    schedule: rawSchedule
      ? normalizeLiveUsersSchedule(rawSchedule)
      : createEmptyLiveUsersSchedule(),
  };
}

export async function getLiveUsersPrediction(
  nowMs = Date.now(),
): Promise<LiveUsersPrediction> {
  const cfg = await getLiveUsersConfig();
  return buildLiveUsersPrediction({
    schedule: cfg.schedule,
    fallbackCount: cfg.baseCount,
    fallbackVariance: cfg.variance,
    nowMs,
  });
}

export interface UserNotificationPreferences {
  betWin: boolean;
  marketResult: boolean;
}

const NOTIFY_BET_WIN_SLUG = "notify_bet_win";
const NOTIFY_MARKET_RESULT_SLUG = "notify_market_result";

export async function getUserNotificationPreferences(
  authId: string,
): Promise<UserNotificationPreferences> {
  const rows = await db
    .select({
      slug: appSettingsTable.setting_slug,
      value: appSettingsTable.value,
    })
    .from(appSettingsTable)
    .where(
      and(
        eq(appSettingsTable.auth_id, authId),
        inArray(appSettingsTable.setting_slug, [
          NOTIFY_BET_WIN_SLUG,
          NOTIFY_MARKET_RESULT_SLUG,
        ]),
      ),
    );

  const map = new Map(rows.map((r) => [r.slug, r.value]));
  const parseBool = (raw: string | undefined) =>
    raw === undefined ? true : raw === "true" || raw === "1";

  return {
    betWin: parseBool(map.get(NOTIFY_BET_WIN_SLUG)),
    marketResult: parseBool(map.get(NOTIFY_MARKET_RESULT_SLUG)),
  };
}

export async function updateUserNotificationPreferences(
  authId: string,
  prefs: UserNotificationPreferences,
): Promise<UserNotificationPreferences> {
  const entries = [
    {
      slug: NOTIFY_BET_WIN_SLUG,
      label: "Bet Win Notifications",
      description: "Receive alerts when your bet wins.",
      value: String(prefs.betWin),
    },
    {
      slug: NOTIFY_MARKET_RESULT_SLUG,
      label: "Market Result Notifications",
      description: "Receive alerts when market results are declared.",
      value: String(prefs.marketResult),
    },
  ];

  await Promise.all(
    entries.map((entry) =>
      db
        .insert(appSettingsTable)
        .values({
          setting_slug: entry.slug,
          label: entry.label,
          description: entry.description,
          value: entry.value,
          value_type: "boolean",
          category: "notifications",
          is_public: true,
          auth_id: authId,
        })
        .onConflictDoUpdate({
          target: [appSettingsTable.setting_slug, appSettingsTable.auth_id],
          targetWhere: isNotNull(appSettingsTable.auth_id),
          set: {
            value: entry.value,
            updated_at: new Date(),
          },
        }),
    ),
  );

  return prefs;
}
