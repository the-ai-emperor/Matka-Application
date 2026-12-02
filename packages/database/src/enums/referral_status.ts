import * as t from "drizzle-orm/pg-core";

export const referralStatusValues = [
  "registered",
  "active",
  "success",
] as const;

export type ReferralStatus = (typeof referralStatusValues)[number];

export const referralStatusEnum = t.pgEnum(
  "referral_status",
  referralStatusValues,
);

