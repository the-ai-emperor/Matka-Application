import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { gameTypeEnum } from "../../../enums/game_type";
import { winningStatusEnum } from "../../../enums/winning_status";
import { authTable } from "../../auth/auth/auth.table";
import { marketResultsTable } from "../market_results/market_results.table";
import { marketsTable } from "../markets/markets.table";

/**
 * Market Bets Table (market_bets)
 *
 * Game Type Option & Session Conventions:
 * - single_ank:   primary_option ("0"-"9"), secondary_option null, session "open" | "close"
 * - jodi:         primary_option ("00"-"99"), secondary_option null, session null
 * - single_panna: primary_option (3-digit panna), secondary_option null, session "open" | "close"
 * - double_panna: primary_option (3-digit panna), secondary_option null, session "open" | "close"
 * - triple_panna: primary_option (3-digit panna), secondary_option null, session "open" | "close"
 * - half_sangam:  primary_option ("0"-"9" ank), secondary_option (3-digit panna), session "open" | "close"
 * - full_sangam:  primary_option (open panna), secondary_option (close panna), session null
 */
export const marketBetsTable = t.pgTable(
  "market_bets",
  {
    id: id(),

    auth_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    market_id: t
      .uuid()
      .references(() => marketsTable.id, { onDelete: "restrict" })
      .notNull(),

    game_type: gameTypeEnum().notNull(),

    session: t.text(),

    primary_option: t.text().notNull(),

    secondary_option: t.text(),

    amount: t.bigint({ mode: "number" }).notNull(),

    rate_multiplier: t.doublePrecision().notNull(),

    potential_payout: t.bigint({ mode: "number" }).notNull(),

    win_status: winningStatusEnum().default("pending").notNull(),

    win_amount: t.bigint({ mode: "number" }).default(0).notNull(),

    bet_date: t
      .date()
      .default(sql`(timezone('Asia/Kolkata', now()))::date`)
      .notNull(),

    result_id: t.uuid().references(() => marketResultsTable.id, {
      onDelete: "set null",
    }),

    ...timestamps(),
  },
  (table) => [
    t.index("market_bets_auth_id_idx").on(table.auth_id),
    t.index("market_bets_market_id_idx").on(table.market_id),
    t.index("market_bets_result_id_idx").on(table.result_id),
    t
      .index("market_bets_auth_updated_at_idx")
      .on(table.auth_id, table.updated_at.desc()),
    t
      .index("market_bets_created_at_primary_opt_idx")
      .on(table.created_at.desc(), table.primary_option.asc()),
    t
      .index("market_bets_market_bet_date_idx")
      .on(table.market_id, table.bet_date),
    t
      .index("market_bets_bet_date_game_type_idx")
      .on(table.bet_date, table.game_type),
    t.index("market_bets_win_status_idx").on(table.win_status),
    t.check("market_bets_amount_positive_ck", sql`${table.amount} > 0`),
    t.check(
      "market_bets_win_amount_non_negative_ck",
      sql`${table.win_amount} >= 0`,
    ),
    t.check(
      "market_bets_session_ck",
      sql`${table.session} IS NULL OR ${table.session} IN ('open', 'close')`,
    ),
  ],
);

export type MarketBetRow = typeof marketBetsTable.$inferSelect;
export type MarketBetInsert = typeof marketBetsTable.$inferInsert;

