import { z } from "zod";
import { gameTypeValues } from "@repo/database/enums/game_type";
import { winningStatusValues } from "@repo/database/enums/winning_status";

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

export const betSessionValues = ["open", "close"] as const;

export const placeBetItemSchema = z
  .object({
    primaryOption: z.string().trim().min(1, "Option is required").max(16),
    secondaryOption: z.string().trim().max(16).nullable().optional(),
    session: z.enum(betSessionValues).nullable().optional(),
    amount: z
      .number()
      .int("Stake amount must be a whole number")
      .positive("Stake amount must be greater than zero"),
  })
  .strict();

export type PlaceBetItemInput = z.infer<typeof placeBetItemSchema>;

export const placeBetsSchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID"),
    gameType: z.enum(gameTypeValues),
    session: z.enum(betSessionValues).nullable().optional(),
    bets: z
      .array(placeBetItemSchema)
      .min(1, "Select at least one number to place a bet")
      .max(250, "Too many bets in a single submission"),
  })
  .strict();

export type PlaceBetsInput = z.infer<typeof placeBetsSchema>;

export const listBetsSchema = z
  .object({
    authId: z.string().uuid().optional(),
    marketId: z.union([z.string().uuid(), z.literal("all")]).optional(),
    gameType: z.union([z.enum(gameTypeValues), z.literal("all")]).optional(),
    session: z.union([z.enum(betSessionValues), z.literal("all")]).optional(),
    winStatus: z
      .union([z.enum(winningStatusValues), z.literal("all")])
      .optional(),
    dateFrom: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    dateTo: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    search: z.string().trim().max(100).optional(),
    page: z.number().int().min(1).optional(),
    limit: z.number().int().min(1).max(100).optional(),
    sortBy: z
      .enum(["created_at", "updated_at", "amount", "game_type", "win_status"])
      .optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
  })
  .strict();

export type ListBetsInput = z.infer<typeof listBetsSchema>;

export const betIdSchema = z
  .object({
    id: z.string().uuid("Invalid bet ID"),
  })
  .strict();

export const updateBetSchema = z
  .object({
    id: z.string().uuid("Invalid bet ID"),
    amount: z
      .number()
      .int("Stake amount must be a whole number")
      .positive("Stake amount must be greater than zero")
      .optional(),
    session: z.enum(betSessionValues).nullable().optional(),
    primaryOption: z.string().trim().min(1).max(16).optional(),
    secondaryOption: z.string().trim().max(16).nullable().optional(),
    winStatus: z.enum(winningStatusValues).optional(),
    winAmount: z
      .number()
      .int("Win amount must be a whole number")
      .nonnegative("Win amount cannot be negative")
      .optional(),
  })
  .strict();

export type UpdateBetInput = z.infer<typeof updateBetSchema>;

export const bidsOverviewSchema = z
  .object({
    dateFrom: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    dateTo: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  })
  .strict();

export type BidsOverviewInput = z.infer<typeof bidsOverviewSchema>;

const isoDateString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)");

const pannaInput = z
  .string()
  .trim()
  .regex(/^\d{3}$/, "Panna must be 3 digits");

export const previewResultFilterValues = [
  "all",
  "win",
  "lost",
  "unknown",
] as const;

export const previewMarketResultSchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID"),
    resultDate: isoDateString,
    openPanna: pannaInput.nullable().optional(),
    closePanna: pannaInput.nullable().optional(),
    filter: z.enum(previewResultFilterValues).optional(),
    search: z.string().trim().max(100).optional(),
    page: z.number().int().min(1).optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();

export type PreviewMarketResultInput = z.infer<
  typeof previewMarketResultSchema
>;

export const declareMarketResultSchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID"),
    resultDate: isoDateString,
    declareType: z.enum(["half", "full"]),
    openPanna: pannaInput,
    closePanna: pannaInput.nullable().optional(),
  })
  .strict();

export type DeclareMarketResultInput = z.infer<
  typeof declareMarketResultSchema
>;

export const deleteMarketResultSchema = z
  .object({
    resultId: z.string().uuid("Invalid result ID"),
  })
  .strict();

export const resultByDateSchema = z
  .object({
    resultDate: isoDateString,
  })
  .strict();

export const resultForMarketSchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID"),
    resultDate: isoDateString,
  })
  .strict();

export const resultIdSchema = z
  .object({
    resultId: z.string().uuid("Invalid result ID"),
  })
  .strict();

export const resultDetailsSchema = z
  .object({
    resultId: z.string().uuid("Invalid result ID"),
    filter: z.enum(previewResultFilterValues).optional(),
    search: z.string().trim().max(100).optional(),
    page: z.number().int().min(1).optional(),
    limit: z.number().int().min(1).max(100).optional(),
  })
  .strict();

export type ResultDetailsInput = z.infer<typeof resultDetailsSchema>;

export const marketChartResultsSchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID"),
    days: z.number().int().min(1).max(365).optional(),
  })
  .strict();

export type MarketChartResultsInput = z.infer<typeof marketChartResultsSchema>;

export const marketDashboardSummarySchema = z
  .object({
    marketId: z.string().uuid("Invalid market ID"),
    dateFrom: isoDateString.optional(),
    dateTo: isoDateString.optional(),
  })
  .strict();

export type MarketDashboardSummaryInput = z.infer<
  typeof marketDashboardSummarySchema
>;
