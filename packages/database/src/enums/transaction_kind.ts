import * as t from "drizzle-orm/pg-core";

export const transactionKindValues = [
  "deposit",
  "withdrawal",
  "bet",
  "bet_win",
  "bet_refund",
  "settlement_add",
  "settlement_subtract",
  "bonus",
] as const;

export type TransactionKind = (typeof transactionKindValues)[number];

export const transactionKindEnum = t.pgEnum(
  "transaction_kind",
  transactionKindValues,
);

