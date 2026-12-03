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

    balance: t.bigint({ mode: "number" }).default(0).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("wallet_auth_id_idx").on(table.auth_id),
    t.index("wallet_status_idx").on(table.status),
    t.unique("wallet_auth_id_uq").on(table.auth_id),
    t.check("wallet_balance_non_negative_ck", sql`${table.balance} >= 0`),
  ],
);

export type WalletRow = typeof walletTable.$inferSelect;
export type WalletInsert = typeof walletTable.$inferInsert;

