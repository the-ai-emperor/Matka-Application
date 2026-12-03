import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { marketsTable } from "./markets.table";

export const marketSelectSchema = createSelectSchema(marketsTable);

export const marketInsertSchema = createInsertSchema(marketsTable, {
  name: z.string().trim().min(1, "market_name_required"),
})
  .omit({
    id: true,
    is_deleted: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const marketUpdateSchema = createUpdateSchema(marketsTable, {
  name: z.string().trim().min(1, "market_name_required"),
})
  .omit({
    id: true,
    is_deleted: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type MarketSelect = z.infer<typeof marketSelectSchema>;
export type MarketInsertInput = z.infer<typeof marketInsertSchema>;
export type MarketUpdateInput = z.infer<typeof marketUpdateSchema>;
