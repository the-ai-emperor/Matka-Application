import * as t from "drizzle-orm/pg-core";

export const userTypeValues = ["user", "demo"] as const;

export type UserType = (typeof userTypeValues)[number];

export const userTypeEnum = t.pgEnum("user_type", userTypeValues);
