import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { authTable } from "../../auth/auth/auth.table";

export type SettingValueType = "string" | "number" | "boolean" | "json";

export type SettingCategory =
  | "finance"
  | "support"
  | "betting"
  | "general"
  | "live_users"
  | "notifications";

export const appSettingsTable = t.pgTable(
  "app_settings",
  {
    id: id(),

    setting_slug: t.text().notNull(),

    label: t.text().notNull(),

    description: t.text().default("").notNull(),

    value: t.text().notNull(),

    value_type: t.text().default("string").$type<SettingValueType>().notNull(),

    category: t.text().default("general").$type<SettingCategory>().notNull(),

    is_public: t.boolean().default(true).notNull(),

    is_bookmarked: t.boolean().default(false).notNull(),

    auth_id: t.uuid().references(() => authTable.id, { onDelete: "cascade" }),

    ...timestamps(),
  },
  (table) => [
    t.index("app_settings_auth_id_idx").on(table.auth_id),
    t.index("app_settings_category_idx").on(table.category),
    t.index("app_settings_is_public_idx").on(table.is_public),
    t.index("app_settings_is_bookmarked_idx").on(table.is_bookmarked),
    t.index("app_settings_created_at_idx").on(table.created_at.desc()),
    t
      .uniqueIndex("app_settings_global_slug_uq")
      .on(table.setting_slug)
      .where(sql`${table.auth_id} IS NULL`),
    t
      .uniqueIndex("app_settings_auth_slug_uq")
      .on(table.setting_slug, table.auth_id)
      .where(sql`${table.auth_id} IS NOT NULL`),
  ],
);

export type AppSettingRow = typeof appSettingsTable.$inferSelect;
export type AppSettingInsert = typeof appSettingsTable.$inferInsert;
