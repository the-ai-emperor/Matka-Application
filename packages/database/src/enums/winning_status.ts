import * as t from "drizzle-orm/pg-core";

export const winningStatusValues = [
  "pending",
  "win",
  "lost",
  "refunded",
  "cancelled",
] as const;

export type WinningStatus = (typeof winningStatusValues)[number];

export const winningStatusEnum = t.pgEnum(
  "winning_status",
  winningStatusValues,
);

