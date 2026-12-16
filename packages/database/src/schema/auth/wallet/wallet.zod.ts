import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { walletTable } from "./wallet.table";

const nonNegativeInt = z.number().int().min(0);

const walletSumRefinements = {
  deposit: nonNegativeInt,
  withdrawal: nonNegativeInt,
  bet: nonNegativeInt,
  bet_win: nonNegativeInt,
  bet_refund: nonNegativeInt,
  settlement_add: nonNegativeInt,
  settlement_subtract: nonNegativeInt,
  bonus: nonNegativeInt,
  locked_balance: nonNegativeInt,
};

export const walletSelectSchema = createSelectSchema(walletTable);

export const walletInsertSchema = createInsertSchema(
  walletTable,
  walletSumRefinements,
)
  .omit({ id: true, auth_id: true, created_at: true, updated_at: true })
  .strict();

export const walletUpdateSchema = createUpdateSchema(
  walletTable,
  walletSumRefinements,
)
  .omit({ id: true, auth_id: true, created_at: true, updated_at: true })
  .strict();

export type WalletSelect = z.infer<typeof walletSelectSchema>;
export type WalletInsertInput = z.infer<typeof walletInsertSchema>;
export type WalletUpdateInput = z.infer<typeof walletUpdateSchema>;
