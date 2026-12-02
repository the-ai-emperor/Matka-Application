import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { authTable } from "./auth.table";

const phoneSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{10}$/, "invalid_phone");

export const authSelectSchema = createSelectSchema(authTable);

export const authInsertSchema = createInsertSchema(authTable, {
  name: z.string().trim().min(2, "name_too_short").max(100, "name_too_long"),
  phone: phoneSchema,
  pin: z.string().min(1, "pin_required"),
})
  .omit({
    id: true,
    user_type: true,
    is_active: true,
    is_verified: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const authUpdateSchema = createUpdateSchema(authTable, {
  name: z.string().trim().min(2, "name_too_short").max(100, "name_too_long"),
  phone: phoneSchema,
  pin: z.string().min(1, "pin_required"),
})
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type AuthSelect = z.infer<typeof authSelectSchema>;
export type AuthInsertInput = z.infer<typeof authInsertSchema>;
export type AuthUpdateInput = z.infer<typeof authUpdateSchema>;
