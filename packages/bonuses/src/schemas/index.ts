import { z } from "zod";
import { bonusKindValues } from "@repo/database/enums/bonus_kind";

export const bonusKindSchema = z.enum(bonusKindValues);

export const bonusIdSchema = z
  .object({
    id: z.string().uuid("Invalid bonus ID"),
  })
  .strict();

export const createBonusSchema = z
  .object({
    kind: bonusKindSchema,
    name: z
      .string()
      .trim()
      .min(1, "Campaign name is required")
      .max(160, "Campaign name is too long"),
    about: z.string().trim().max(2000).default(""),
    validFrom: z.string().trim().optional(),
    validTill: z.string().trim().nullable().optional(),
    isActive: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
    bonusAmountRupees: z.number().int().min(1, "Bonus amount must be >= ₹1"),
    minTriggerAmountRupees: z.number().int().min(0).default(0),
    showAt: z.array(z.string().trim().min(1)).default([]),
    claimLimit: z.number().int().min(1).nullable().optional(),
    marketId: z.string().uuid().nullable().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .strict();

export type CreateBonusInput = z.infer<typeof createBonusSchema>;

export const updateBonusSchema = createBonusSchema
  .partial()
  .extend({
    id: z.string().uuid("Invalid bonus ID"),
  })
  .strict();

export type UpdateBonusInput = z.infer<typeof updateBonusSchema>;

export const toggleBonusActiveSchema = z
  .object({
    id: z.string().uuid("Invalid bonus ID"),
    isActive: z.boolean(),
  })
  .strict();

export type ToggleBonusActiveInput = z.infer<typeof toggleBonusActiveSchema>;

export const toggleBonusFeaturedSchema = z
  .object({
    id: z.string().uuid("Invalid bonus ID"),
    isFeatured: z.boolean(),
  })
  .strict();

export type ToggleBonusFeaturedInput = z.infer<
  typeof toggleBonusFeaturedSchema
>;

export const adminBonusStatsSchema = z
  .object({
    dateFrom: z.string().trim().optional(),
    dateTo: z.string().trim().optional(),
  })
  .strict();

export type AdminBonusStatsInput = z.infer<typeof adminBonusStatsSchema>;

export const listBonusClaimsSchema = z
  .object({
    bonusId: z.string().uuid().optional(),
    limit: z.number().int().min(1).max(200).default(100),
  })
  .strict();

export type ListBonusClaimsInput = z.infer<typeof listBonusClaimsSchema>;
