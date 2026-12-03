import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { transactionsTable } from "./transactions.table";

export const transactionSelectSchema = createSelectSchema(transactionsTable);

export const transactionInsertSchema = createInsertSchema(transactionsTable, {
  amount: z.number().int().positive("transaction_amount_positive"),
})
  .omit({
    id: true,
    auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const transactionUpdateSchema = createUpdateSchema(transactionsTable, {
  amount: z.number().int().positive("transaction_amount_positive"),
})
  .omit({
    id: true,
    auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type TransactionSelect = z.infer<typeof transactionSelectSchema>;
export type TransactionInsertInput = z.infer<typeof transactionInsertSchema>;
export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>;

