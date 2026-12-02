import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";
import { id, timestamps } from "../../../_shared/columns";
import { userTypeEnum } from "../../../enums/user_type";

export const authTable = t.pgTable(
  "auth",
  {
    id: id(),

    name: t.text().notNull(),

    phone: t.varchar({ length: 10 }).notNull(),

    pin: t.text().notNull(),

    user_type: userTypeEnum().default("user").notNull(),

    is_active: t.boolean().default(true).notNull(),

    is_verified: t.boolean().default(false).notNull(),

    ...timestamps(),
  },
  (table) => [
    t.index("auth_is_active_idx").on(table.is_active),
    t.index("auth_user_type_idx").on(table.user_type),
    t.unique("auth_phone_uq").on(table.phone),
    t.check("auth_phone_ck", sql`${table.phone} ~ '^[0-9]{10}$'`),
  ],
);

export type AuthRow = typeof authTable.$inferSelect;
export type AuthInsert = typeof authTable.$inferInsert;
