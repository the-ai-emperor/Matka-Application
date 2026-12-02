"use server";

import {
  listSettingsSchema,
  resetSettingSchema,
  upsertSettingSchema,
} from "@repo/settings/schemas";
import * as settingsService from "@repo/settings/server";
import { adminAction } from "@/lib/safe-action.server";

export const listSettingsAction = adminAction
  .metadata({ name: "admin.settings.list" })
  .inputSchema(listSettingsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return settingsService.listSettingsForAdmin(ctx.user, parsedInput);
  });

export const upsertSettingAction = adminAction
  .metadata({ name: "admin.settings.upsert" })
  .inputSchema(upsertSettingSchema)
  .action(async ({ ctx, parsedInput }) => {
    return settingsService.upsertSettingByAdmin(ctx.user, parsedInput);
  });

export const resetSettingAction = adminAction
  .metadata({ name: "admin.settings.reset" })
  .inputSchema(resetSettingSchema)
  .action(async ({ ctx, parsedInput }) => {
    return settingsService.resetSettingByAdmin(ctx.user, parsedInput);
  });

