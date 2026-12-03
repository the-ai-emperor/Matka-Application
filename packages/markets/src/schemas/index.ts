import { z } from "zod";
import { gameTypeValues } from "@repo/database/enums/game_type";

export const createMarketSchema = z
  .object({
    name: z.string().trim().min(1, "Market name is required").max(120),
    openingTime: z.string().trim().min(4, "Opening time is required"),
    closingTime: z.string().trim().min(4, "Closing time is required"),
    isActive: z.boolean().default(true),
    isHoliday: z.boolean().default(false),
    weeklyHolidays: z.array(z.string().trim().min(1)).default([]),
  })
  .strict();

export type CreateMarketInput = z.infer<typeof createMarketSchema>;

export const updateMarketSchema = z
  .object({
    id: z.string().uuid("Invalid market ID"),
    name: z
      .string()
      .trim()
      .min(1, "Market name is required")
      .max(120)
      .optional(),
    openingTime: z.string().trim().min(4).optional(),
    closingTime: z.string().trim().min(4).optional(),
    isActive: z.boolean().optional(),
    isHoliday: z.boolean().optional(),
    weeklyHolidays: z.array(z.string().trim().min(1)).optional(),
  })
  .strict();

export type UpdateMarketInput = z.infer<typeof updateMarketSchema>;

export const marketIdSchema = z
  .object({
    id: z.string().uuid("Invalid market ID"),
  })
  .strict();

export const createMarketHolidaySchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID"),
    date: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid holiday date"),
    reason: z.string().trim().min(1, "Holiday reason is required").max(200),
  })
  .strict();

export type CreateMarketHolidayInput = z.infer<
  typeof createMarketHolidaySchema
>;

export const marketHolidayIdSchema = z
  .object({
    id: z.string().uuid("Invalid holiday ID"),
  })
  .strict();

export const listGameRatesSchema = z
  .object({
    marketId: z.string().uuid().nullable().optional(),
  })
  .strict();

export type ListGameRatesInput = z.infer<typeof listGameRatesSchema>;

export const gameRateIdSchema = z
  .object({
    id: z.string().uuid("Invalid game rate ID"),
  })
  .strict();

export const createGameRateSchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID").nullable().optional(),
    gameType: z.enum(gameTypeValues),
    baseValue: z.number().int().min(1, "Base value must be at least 1"),
    rateValue: z.number().int().min(1, "Rate value must be greater than 0"),
    isFeatured: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .strict();

export type CreateGameRateInput = z.infer<typeof createGameRateSchema>;

export const updateGameRateSchema = z
  .object({
    id: z.string().uuid("Invalid game rate ID"),
    marketId: z.string().uuid("Invalid market ID").nullable().optional(),
    gameType: z.enum(gameTypeValues).optional(),
    baseValue: z.number().int().min(1).optional(),
    rateValue: z.number().int().min(1).optional(),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export type UpdateGameRateInput = z.infer<typeof updateGameRateSchema>;
