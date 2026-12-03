import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { gameTypeEnum } from "../../../enums/game_type";
import { marketsTable } from "../markets/markets.table";

export const gameRatesTable = t.pgTable(
  "game_rates",
  {
    id: id(),

    market_id: t
      .uuid()
      .references(() => marketsTable.id, { onDelete: "cascade" }),

    game_type: gameTypeEnum().notNull(),

    base_value: t.integer().default(1).notNull(),

    rate_value: t.integer().notNull(),

    is_featured: t.boolean().default(false).notNull(),

    is_active: t.boolean().default(true).notNull(),

    is_deleted: t.boolean().default(false).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("game_rates_is_deleted_idx").on(table.is_deleted),
    t.index("game_rates_market_id_idx").on(table.market_id),
    t
      .uniqueIndex("game_rates_default_uq")
      .on(table.game_type)
      .where(sql`${table.market_id} IS NULL AND ${table.is_deleted} = false`),
    t
      .uniqueIndex("game_rates_market_uq")
      .on(table.game_type, table.market_id)
      .where(
        sql`${table.market_id} IS NOT NULL AND ${table.is_deleted} = false`,
      ),
  ],
);

export type GameRateRow = typeof gameRatesTable.$inferSelect;
export type GameRateInsert = typeof gameRatesTable.$inferInsert;
