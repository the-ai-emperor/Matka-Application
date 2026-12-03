import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";

export const marketsTable = t.pgTable(
  "markets",
  {
    id: id(),

    name: t.text().notNull(),

    opening_time: t.time().notNull(),

    closing_time: t.time().notNull(),

    is_active: t.boolean().default(true).notNull(),

    is_holiday: t.boolean().default(false).notNull(),

    weekly_holidays: t
      .text()
      .array()
      .default(sql`'{}'::text[]`)
      .notNull(),

    is_deleted: t.boolean().default(false).notNull(),

    ...timestamps(),
  },
  (table) => [t.index("markets_is_deleted_idx").on(table.is_deleted)],
);

export type MarketRow = typeof marketsTable.$inferSelect;
export type MarketInsert = typeof marketsTable.$inferInsert;
