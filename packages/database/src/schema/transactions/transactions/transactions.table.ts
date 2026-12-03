import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { transactionKindEnum } from "../../../enums/transaction_kind";
import { transactionStatusEnum } from "../../../enums/transaction_status";
import { authTable } from "../../auth/auth/auth.table";

export const transactionsTable = t.pgTable(
  "transactions",
  {
    id: id(),

    auth_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    amount: t.bigint({ mode: "number" }).notNull(),

    kind: transactionKindEnum().notNull(),

    status: transactionStatusEnum().default("pending").notNull(),

    note: t.text(),

    system_note: t.text(),

    ref_id: t.uuid(),

    is_automatic: t.boolean().default(false).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("transactions_auth_id_idx").on(table.auth_id),
    t.index("transactions_ref_id_kind_idx").on(table.ref_id, table.kind),
    t
      .index("transactions_auth_status_kind_idx")
      .on(table.auth_id, table.status, table.kind),
    t
      .index("transactions_auth_created_at_idx")
      .on(table.auth_id, table.created_at.desc()),
    t.index("transactions_created_at_idx").on(table.created_at.desc()),
    t.check("transactions_amount_positive_ck", sql`${table.amount} > 0`),
  ],
);

export type TransactionRow = typeof transactionsTable.$inferSelect;
export type TransactionInsert = typeof transactionsTable.$inferInsert;

