import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id } from "../../../_shared/columns";
import { authTable } from "../../auth/auth/auth.table";
import { transactionsTable } from "../../transactions/transactions/transactions.table";
import { bonusesTable } from "../bonuses/bonuses.table";

export const bonusClaimsTable = t.pgTable(
  "bonus_claims",
  {
    id: id(),

    bonus_id: t
      .uuid()
      .references(() => bonusesTable.id, { onDelete: "cascade" })
      .notNull(),

    auth_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    transaction_id: t
      .uuid()
      .references(() => transactionsTable.id, { onDelete: "set null" }),

    amount: t.bigint({ mode: "number" }).notNull(),

    ref_id: t.text().default("").notNull(),

    metadata: t.jsonb().$type<Record<string, unknown>>().default({}).notNull(),

    created_at: t.timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    t.index("bonus_claims_auth_bonus_idx").on(table.auth_id, table.bonus_id),
    t.index("bonus_claims_bonus_id_idx").on(table.bonus_id),
    t.index("bonus_claims_transaction_id_idx").on(table.transaction_id),
    t.index("bonus_claims_created_at_idx").on(table.created_at.desc()),
    t
      .uniqueIndex("bonus_claims_bonus_auth_ref_uq")
      .on(table.bonus_id, table.auth_id, table.ref_id)
      .where(sql`${table.ref_id} <> ''`),
    t.check("bonus_claims_amount_positive_ck", sql`${table.amount} > 0`),
  ],
);

export type BonusClaimRow = typeof bonusClaimsTable.$inferSelect;
export type BonusClaimInsert = typeof bonusClaimsTable.$inferInsert;

