import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { paymentStatusEnum } from "../../../enums/payment_status";
import { authTable } from "../../auth/auth/auth.table";
import { transactionsTable } from "../transactions/transactions.table";

export const paymentsTable = t.pgTable(
  "payments",
  {
    id: id(),

    auth_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    transaction_id: t
      .uuid()
      .references(() => transactionsTable.id, { onDelete: "set null" }),

    gateway_order_id: t.text(),
    link_token: t.text(),
    payment_url: t.text(),
    provider: t.text(),
    merchant_account_id: t.text(),
    account_label: t.text(),
    template: t.text(),

    amount: t.bigint({ mode: "number" }).notNull(),
    currency: t.varchar({ length: 3 }).default("INR").notNull(),

    status: paymentStatusEnum().default("pending").notNull(),
    mxpay_status: t.text(),

    utr: t.text(),
    gateway_txn_id: t.text(),
    paid_at: t.timestamp({ withTimezone: true, mode: "date" }),

    customer_mobile: t.text(),
    remark: t.text(),

    error_code: t.text(),
    error_description: t.text(),

    expires_at: t.timestamp({ withTimezone: true, mode: "date" }),

    captured_via: t.text(),
    metadata: t.jsonb().$type<Record<string, unknown>>().default({}).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("payments_auth_id_idx").on(table.auth_id),
    t.index("payments_transaction_id_idx").on(table.transaction_id),
    t.uniqueIndex("payments_gateway_order_id_uidx").on(table.gateway_order_id),
    t.index("payments_link_token_idx").on(table.link_token),
    t.index("payments_status_idx").on(table.status),
    t.index("payments_created_at_idx").on(table.created_at.desc()),
    t.index("payments_expires_at_idx").on(table.expires_at),
    t.check("payments_amount_positive_ck", sql`${table.amount} > 0`),
  ],
);

export type PaymentRow = typeof paymentsTable.$inferSelect;
export type PaymentInsert = typeof paymentsTable.$inferInsert;
