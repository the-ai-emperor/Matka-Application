import * as t from "drizzle-orm/pg-core";

export const payoutMethodTypeValues = ["upi", "bank", "phone"] as const;

export type PayoutMethodType = (typeof payoutMethodTypeValues)[number];

export const payoutMethodTypeEnum = t.pgEnum(
  "payout_method_type",
  payoutMethodTypeValues,
);

