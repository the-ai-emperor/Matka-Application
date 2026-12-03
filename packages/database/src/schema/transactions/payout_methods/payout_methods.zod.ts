import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { payoutMethodsTable } from "./payout_methods.table";

export const payoutMethodSelectSchema = createSelectSchema(payoutMethodsTable);

export const payoutMethodInsertSchema = createInsertSchema(payoutMethodsTable, {
  title: z.string().trim().min(1, "payout_title_required"),
})
  .omit({
    id: true,
    auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const payoutMethodUpdateSchema = createUpdateSchema(payoutMethodsTable, {
  title: z.string().trim().min(1, "payout_title_required"),
})
  .omit({
    id: true,
    auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type PayoutMethodSelect = z.infer<typeof payoutMethodSelectSchema>;
export type PayoutMethodInsertInput = z.infer<typeof payoutMethodInsertSchema>;
export type PayoutMethodUpdateInput = z.infer<typeof payoutMethodUpdateSchema>;

