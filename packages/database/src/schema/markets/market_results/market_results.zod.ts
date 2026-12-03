import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { marketResultsTable } from "./market_results.table";

export const marketResultSelectSchema = createSelectSchema(marketResultsTable);

export const marketResultInsertSchema = createInsertSchema(marketResultsTable)
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const marketResultUpdateSchema = createUpdateSchema(marketResultsTable)
  .omit({
    id: true,
    market_id: true,
    result_date: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type MarketResultSelect = z.infer<typeof marketResultSelectSchema>;
export type MarketResultInsertInput = z.infer<typeof marketResultInsertSchema>;
export type MarketResultUpdateInput = z.infer<typeof marketResultUpdateSchema>;

