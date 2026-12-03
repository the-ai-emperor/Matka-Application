import { pgEnum } from "drizzle-orm/pg-core";

export const walletStatusValues = ["active", "inactive", "frozen"] as const;

export const walletStatusEnum = pgEnum("wallet_status", walletStatusValues);

export type WalletStatus = (typeof walletStatusValues)[number];

