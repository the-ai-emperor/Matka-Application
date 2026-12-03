import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { marketsTable } from "../markets/markets.table";

export const marketHolidaysTable = t.pgTable(
  "market_holidays",
  {
    id: id(),

    market_id: t
      .uuid()
      .references(() => marketsTable.id, { onDelete: "cascade" })
      .notNull(),

    date: t.date().notNull(),

    reason: t.text().notNull(),

    ...timestamps(),
  },
  (table) => [t.index("market_holidays_market_id_idx").on(table.market_id)],
);

export type MarketHolidayRow = typeof marketHolidaysTable.$inferSelect;
export type MarketHolidayInsert = typeof marketHolidaysTable.$inferInsert;
