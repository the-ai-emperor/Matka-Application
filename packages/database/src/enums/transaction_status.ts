import * as t from "drizzle-orm/pg-core";

export const transactionStatusValues = [
  "pending",
  "success",
  "failed",
] as const;

export type TransactionStatus = (typeof transactionStatusValues)[number];

export const transactionStatusEnum = t.pgEnum(
  "transaction_status",
  transactionStatusValues,
);

