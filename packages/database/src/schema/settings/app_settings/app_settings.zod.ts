import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { appSettingsTable } from "./app_settings.table";

export const settingValueTypes = [
  "string",
  "number",
  "boolean",
  "json",
] as const;

export const settingCategories = [
  "finance",
  "support",
  "betting",
  "general",
  "live_users",
  "notifications",
] as const;

export const appSettingSelectSchema = createSelectSchema(appSettingsTable);

export const appSettingInsertSchema = createInsertSchema(appSettingsTable, {
  setting_slug: z.string().trim().min(1, "setting_slug_required"),
  label: z.string().trim().min(1, "label_required"),
  value_type: z.enum(settingValueTypes),
  category: z.enum(settingCategories),
})
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const appSettingUpdateSchema = createUpdateSchema(appSettingsTable, {
  setting_slug: z.string().trim().min(1, "setting_slug_required"),
  label: z.string().trim().min(1, "label_required"),
  value_type: z.enum(settingValueTypes),
  category: z.enum(settingCategories),
})
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type AppSettingSelect = z.infer<typeof appSettingSelectSchema>;
export type AppSettingInsertInput = z.infer<typeof appSettingInsertSchema>;
export type AppSettingUpdateInput = z.infer<typeof appSettingUpdateSchema>;
