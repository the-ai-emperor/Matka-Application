import * as t from "drizzle-orm/pg-core";
import { timestamps } from "../../../_shared/columns";
import { authTable } from "../../auth/auth/auth.table";

export const userReferralCodesTable = t.pgTable(
  "user_referral_codes",
  {
    auth_id: t
      .uuid()
      .primaryKey()
      .references(() => authTable.id, { onDelete: "cascade" }),

    code: t.text().notNull(),

    total_referrals: t.integer().default(0).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("user_referral_codes_code_idx").on(table.code),
    t.unique("user_referral_codes_code_uq").on(table.code),
  ],
);

export type UserReferralCodeRow = typeof userReferralCodesTable.$inferSelect;
export type UserReferralCodeInsert = typeof userReferralCodesTable.$inferInsert;

