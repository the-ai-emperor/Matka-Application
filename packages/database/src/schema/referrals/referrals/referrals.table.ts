import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { referralStatusEnum } from "../../../enums/referral_status";
import { authTable } from "../../auth/auth/auth.table";

export const referralsTable = t.pgTable(
  "referrals",
  {
    id: id(),

    referrer_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    referred_auth_id: t
      .uuid()
      .references(() => authTable.id, { onDelete: "cascade" })
      .notNull(),

    referral_code: t.text().notNull(),

    status: referralStatusEnum().default("registered").notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("referrals_referrer_id_idx").on(table.referrer_id),
    t.index("referrals_referred_auth_id_idx").on(table.referred_auth_id),
    t.index("referrals_status_idx").on(table.status),
    t.index("referrals_created_at_idx").on(table.created_at.desc()),
    t.unique("referrals_referred_auth_id_uq").on(table.referred_auth_id),
    t.check(
      "referrals_no_self_referral_ck",
      sql`${table.referrer_id} <> ${table.referred_auth_id}`,
    ),
  ],
);

export type ReferralRow = typeof referralsTable.$inferSelect;
export type ReferralInsert = typeof referralsTable.$inferInsert;

