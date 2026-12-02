import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { z } from "zod";
import { authOtpsTable } from "./auth_otps.table";

export const authOtpSelectSchema = createSelectSchema(authOtpsTable);

export const authOtpInsertSchema = createInsertSchema(authOtpsTable, {
  phone: z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, "invalid_phone"),
  code_hash: z.string().min(1, "code_hash_required"),
})
  .omit({
    id: true,
    expires_at: true,
    created_at: true,
  })
  .strict();

export type AuthOtpSelect = z.infer<typeof authOtpSelectSchema>;
export type AuthOtpInsertInput = z.infer<typeof authOtpInsertSchema>;
