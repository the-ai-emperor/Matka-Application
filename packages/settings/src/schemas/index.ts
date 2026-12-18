import { z } from "zod";

export const listSettingsSchema = z
  .object({
    authId: z.string().uuid().nullable().optional(),
  })
  .strict();

export const upsertSettingSchema = z
  .object({
    slug: z.string().trim().min(1, "setting_slug_required"),
    value: z.union([
      z.string(),
      z.number(),
      z.boolean(),
      z.record(z.string(), z.unknown()),
    ]),
    authId: z.string().uuid().nullable().optional(),
  })
  .strict();

export const resetSettingSchema = z
  .object({
    slug: z.string().trim().min(1, "setting_slug_required"),
    authId: z.string().uuid().nullable().optional(),
  })
  .strict();

export const toggleSettingBookmarkSchema = z
  .object({
    slug: z.string().trim().min(1, "setting_slug_required"),
    isBookmarked: z.boolean(),
    authId: z.string().uuid().nullable().optional(),
  })
  .strict();
