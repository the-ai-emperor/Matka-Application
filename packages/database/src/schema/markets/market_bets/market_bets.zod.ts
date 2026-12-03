import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { marketBetsTable } from "./market_bets.table";

export const marketBetSelectSchema = createSelectSchema(marketBetsTable);

export const marketBetInsertSchema = createInsertSchema(marketBetsTable, {
  primary_option: z.string().trim().min(1, "primary_option_required"),
  amount: z.number().int().positive("bet_amount_positive"),
})
  .omit({
    id: true,
    win_status: true,
    win_amount: true,
    result_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const marketBetUpdateSchema = createUpdateSchema(marketBetsTable, {
  amount: z.number().int().positive("bet_amount_positive"),
  win_amount: z.number().int().nonnegative("win_amount_non_negative"),
})
  .omit({
    id: true,
    auth_id: true,
    market_id: true,
    game_type: true,
    bet_date: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type MarketBetSelect = z.infer<typeof marketBetSelectSchema>;
export type MarketBetInsertInput = z.infer<typeof marketBetInsertSchema>;
export type MarketBetUpdateInput = z.infer<typeof marketBetUpdateSchema>;

