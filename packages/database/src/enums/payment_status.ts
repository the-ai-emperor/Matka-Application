import * as t from "drizzle-orm/pg-core";

export const paymentStatusValues = [
  "pending",
  "captured",
  "failed",
  "expired",
] as const;

export type PaymentStatus = (typeof paymentStatusValues)[number];

export const paymentStatusEnum = t.pgEnum(
  "payment_status",
  paymentStatusValues,
);
