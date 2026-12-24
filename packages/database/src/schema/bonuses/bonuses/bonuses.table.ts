import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { bonusKindEnum } from "../../../enums/bonus_kind";
import { marketsTable } from "../../markets/markets/markets.table";

export const bonusesTable = t.pgTable(
  "bonuses",
  {
    id: id(),

    kind: bonusKindEnum().notNull(),

    name: t.text().notNull(),

    about: t.text().default("").notNull(),

    valid_from: t.timestamp({ withTimezone: true }).defaultNow().notNull(),

    valid_till: t.timestamp({ withTimezone: true }),

    is_active: t.boolean().default(true).notNull(),

    is_featured: t.boolean().default(false).notNull(),

    is_deleted: t.boolean().default(false).notNull(),

    bonus_amount: t.bigint({ mode: "number" }).default(0).notNull(),

    min_trigger_amount: t.bigint({ mode: "number" }).default(0).notNull(),

    show_at: t
      .text()
      .array()
      .default(sql`'{}'::text[]`)
      .notNull(),

    claim_limit: t.integer(),

    market_id: t
      .uuid()
      .references(() => marketsTable.id, { onDelete: "set null" }),

    metadata: t.jsonb().$type<Record<string, unknown>>().default({}).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("bonuses_is_deleted_idx").on(table.is_deleted),
    t.index("bonuses_is_featured_idx").on(table.is_featured),
    t
      .index("bonuses_active_window_idx")
      .on(table.is_active, table.valid_from, table.valid_till),
    t.index("bonuses_kind_idx").on(table.kind),
    t.index("bonuses_market_id_idx").on(table.market_id),
    t.index("bonuses_created_at_idx").on(table.created_at.desc()),
    t.check("bonuses_bonus_amount_non_neg_ck", sql`${table.bonus_amount} >= 0`),
    t.check(
      "bonuses_min_trigger_non_neg_ck",
      sql`${table.min_trigger_amount} >= 0`,
    ),
    t.check(
      "bonuses_claim_limit_positive_ck",
      sql`${table.claim_limit} IS NULL OR ${table.claim_limit} >= 1`,
    ),
  ],
);

export type BonusRow = typeof bonusesTable.$inferSelect;
export type BonusInsert = typeof bonusesTable.$inferInsert;
