import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { walletStatusEnum } from "../../../enums/wallet_status";
import { authTable } from "../auth/auth.table";

export const walletTable = t.pgTable(
  "wallet",
  {
    id: id(),

    auth_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    status: walletStatusEnum().default("active").notNull(),

    is_withdrawal_enabled: t.boolean().default(true).notNull(),

    deposit: t.bigint({ mode: "number" }).default(0).notNull(),

    withdrawal: t.bigint({ mode: "number" }).default(0).notNull(),

    bet: t.bigint({ mode: "number" }).default(0).notNull(),

    bet_win: t.bigint({ mode: "number" }).default(0).notNull(),

    bet_refund: t.bigint({ mode: "number" }).default(0).notNull(),

    settlement_add: t.bigint({ mode: "number" }).default(0).notNull(),

    settlement_subtract: t.bigint({ mode: "number" }).default(0).notNull(),

    bonus: t.bigint({ mode: "number" }).default(0).notNull(),

    locked_balance: t.bigint({ mode: "number" }).default(0).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("wallet_auth_id_idx").on(table.auth_id),
    t.index("wallet_status_idx").on(table.status),
    t.unique("wallet_auth_id_uq").on(table.auth_id),
    t.check("wallet_deposit_non_negative_ck", sql`${table.deposit} >= 0`),
    t.check("wallet_withdrawal_non_negative_ck", sql`${table.withdrawal} >= 0`),
    t.check("wallet_bet_non_negative_ck", sql`${table.bet} >= 0`),
    t.check("wallet_bet_win_non_negative_ck", sql`${table.bet_win} >= 0`),
    t.check("wallet_bet_refund_non_negative_ck", sql`${table.bet_refund} >= 0`),
    t.check(
      "wallet_settlement_add_non_negative_ck",
      sql`${table.settlement_add} >= 0`,
    ),
    t.check(
      "wallet_settlement_subtract_non_negative_ck",
      sql`${table.settlement_subtract} >= 0`,
    ),
    t.check("wallet_bonus_non_negative_ck", sql`${table.bonus} >= 0`),
    t.check(
      "wallet_locked_balance_non_negative_ck",
      sql`${table.locked_balance} >= 0`,
    ),
  ],
);

export type WalletRow = typeof walletTable.$inferSelect;
export type WalletInsert = typeof walletTable.$inferInsert;
