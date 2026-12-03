import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { payoutMethodTypeEnum } from "../../../enums/payout_method_type";
import { authTable } from "../../auth/auth/auth.table";

export const payoutMethodsTable = t.pgTable(
  "payout_methods",
  {
    id: id(),

    auth_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    type: payoutMethodTypeEnum().notNull(),

    title: t.text().notNull(),

    upi_id: t.text(),

    bank_name: t.text(),

    account_number: t.text(),

    ifsc_code: t.text(),

    account_holder_name: t.text(),

    phone_number: t.text(),

    is_default: t.boolean().default(false).notNull(),

    ...timestamps(),
  },
  (table) => [
    t
      .index("payout_methods_auth_default_created_idx")
      .on(table.auth_id, table.is_default.desc(), table.created_at.desc()),
  ],
);

export type PayoutMethodRow = typeof payoutMethodsTable.$inferSelect;
export type PayoutMethodInsert = typeof payoutMethodsTable.$inferInsert;

