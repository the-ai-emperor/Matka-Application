import { sql } from "drizzle-orm";
import * as t from "drizzle-orm/pg-core";

export function id() {
  return t.uuid().primaryKey().defaultRandom();
}

export function timestamps() {
  return {
    created_at: t.timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: t
      .timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => sql`now()`)
      .notNull(),
  };
}
