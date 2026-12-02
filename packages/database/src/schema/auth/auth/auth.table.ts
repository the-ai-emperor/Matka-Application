import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";

export const authTable = t.pgTable(
  "auth",
  {
    id: id(),

    name: t.text().notNull(),

    phone: t.varchar({ length: 10 }).notNull(),

    pin: t.text().notNull(),

    is_active: t.boolean().default(true).notNull(),

    is_verified: t.boolean().default(false).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("auth_is_active_idx").on(table.is_active),
    t.unique("auth_phone_uq").on(table.phone),
    t.check("auth_phone_ck", sql`${table.phone} ~ '^[0-9]{10}$'`),
  ],
);

export type AuthRow = typeof authTable.$inferSelect;
export type AuthInsert = typeof authTable.$inferInsert;
