import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { gameRatesTable } from "./game_rates.table";

export const gameRateSelectSchema = createSelectSchema(gameRatesTable);

export const gameRateInsertSchema = createInsertSchema(gameRatesTable, {
  base_value: z.number().int().min(1, "base_value_min_1"),
  rate_value: z.number().int().min(1, "rate_value_min_1"),
})
  .omit({
    id: true,
    is_deleted: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const gameRateUpdateSchema = createUpdateSchema(gameRatesTable, {
  base_value: z.number().int().min(1, "base_value_min_1"),
  rate_value: z.number().int().min(1, "rate_value_min_1"),
})
  .omit({
    id: true,
    is_deleted: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type GameRateSelect = z.infer<typeof gameRateSelectSchema>;
export type GameRateInsertInput = z.infer<typeof gameRateInsertSchema>;
export type GameRateUpdateInput = z.infer<typeof gameRateUpdateSchema>;
