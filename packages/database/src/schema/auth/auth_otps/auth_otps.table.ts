import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id } from "../../../_shared/columns";
import { otpPurposeEnum } from "../../../enums/otp_purpose";

export const authOtpsTable = t.pgTable(
  "auth_otps",
  {
    id: id(),

    phone: t.varchar({ length: 10 }).notNull(),

    purpose: otpPurposeEnum().notNull(),

    code_hash: t.text().notNull(),

    expires_at: t
      .timestamp({ withTimezone: true })
      .default(sql`now() + interval '15 minutes'`)
      .notNull(),

    created_at: t.timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    t.index("auth_otps_phone_purpose_idx").on(table.phone, table.purpose),
    t.index("auth_otps_expires_at_idx").on(table.expires_at),
    t.check("auth_otps_phone_ck", sql`${table.phone} ~ '^[0-9]{10}$'`),
  ],
);

export type AuthOtpRow = typeof authOtpsTable.$inferSelect;
export type AuthOtpInsert = typeof authOtpsTable.$inferInsert;
