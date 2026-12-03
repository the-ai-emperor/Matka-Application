import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { marketsTable } from "../markets/markets.table";

/**
 * Market Results Table (market_results)
 *
 * Stores daily outcomes for markets.
 * - Half Result (Open): open_panna, open_digit, half_result_at
 * - Full Result (Close): close_panna, close_digit, jodi, full_result_at
 */
export const marketResultsTable = t.pgTable(
  "market_results",
  {
    id: id(),

    market_id: t
      .uuid()
      .references(() => marketsTable.id, { onDelete: "cascade" })
      .notNull(),

    result_date: t
      .date()
      .default(sql`(timezone('Asia/Kolkata', now()))::date`)
      .notNull(),

    open_panna: t.text(),

    close_panna: t.text(),

    open_digit: t.text(),

    close_digit: t.text(),

    jodi: t.text(),

    half_result_at: t.timestamp({ withTimezone: true }),

    full_result_at: t.timestamp({ withTimezone: true }),

    ...timestamps(),
  },
  (table) => [
    t
      .unique("market_results_market_id_result_date_uq")
      .on(table.market_id, table.result_date),
    t.index("market_results_market_id_idx").on(table.market_id),
    t.index("market_results_result_date_idx").on(table.result_date),
  ],
);

export type MarketResultRow = typeof marketResultsTable.$inferSelect;
export type MarketResultInsert = typeof marketResultsTable.$inferInsert;

