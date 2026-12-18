import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { paymentsTable } from "./payments.table";

export const paymentSelectSchema = createSelectSchema(paymentsTable);

export const paymentInsertSchema = createInsertSchema(paymentsTable, {
  amount: z.number().int().positive("payment_amount_positive"),
})
  .omit({
    id: true,
    auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const paymentUpdateSchema = createUpdateSchema(paymentsTable, {
  amount: z.number().int().positive("payment_amount_positive"),
})
  .omit({
    id: true,
    auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type PaymentSelect = z.infer<typeof paymentSelectSchema>;
export type PaymentInsertInput = z.infer<typeof paymentInsertSchema>;
export type PaymentUpdateInput = z.infer<typeof paymentUpdateSchema>;
