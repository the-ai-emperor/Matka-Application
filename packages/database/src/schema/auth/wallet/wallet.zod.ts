import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { walletTable } from "./wallet.table";

export const walletSelectSchema = createSelectSchema(walletTable);

export const walletInsertSchema = createInsertSchema(walletTable, {
  balance: z.number().int().min(0),
})
  .omit({ id: true, auth_id: true, created_at: true, updated_at: true })
  .strict();

export const walletUpdateSchema = createUpdateSchema(walletTable, {
  balance: z.number().int().min(0),
})
  .omit({ id: true, auth_id: true, created_at: true, updated_at: true })
  .strict();

export type WalletSelect = z.infer<typeof walletSelectSchema>;
export type WalletInsertInput = z.infer<typeof walletInsertSchema>;
export type WalletUpdateInput = z.infer<typeof walletUpdateSchema>;
