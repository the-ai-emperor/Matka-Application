import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { marketHolidaysTable } from "./market_holidays.table";

export const marketHolidaySelectSchema =
  createSelectSchema(marketHolidaysTable);

export const marketHolidayInsertSchema = createInsertSchema(
  marketHolidaysTable,
  {
    reason: z.string().trim().min(1, "holiday_reason_required"),
  },
)
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const marketHolidayUpdateSchema = createUpdateSchema(
  marketHolidaysTable,
  {
    reason: z.string().trim().min(1, "holiday_reason_required"),
  },
)
  .omit({
    id: true,
    market_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type MarketHolidaySelect = z.infer<typeof marketHolidaySelectSchema>;
export type MarketHolidayInsertInput = z.infer<
  typeof marketHolidayInsertSchema
>;
export type MarketHolidayUpdateInput = z.infer<
  typeof marketHolidayUpdateSchema
>;
