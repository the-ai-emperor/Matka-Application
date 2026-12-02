import * as t from "drizzle-orm/pg-core";

export const userTypeValues = ["admin", "user", "demo"] as const;

export type UserType = (typeof userTypeValues)[number];

export const userTypeEnum = t.pgEnum("user_type", userTypeValues);

