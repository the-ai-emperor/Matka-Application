import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { userReferralCodesTable } from "./user_referral_codes.table";

export const userReferralCodeSelectSchema = createSelectSchema(
  userReferralCodesTable,
);

export const userReferralCodeInsertSchema = createInsertSchema(
  userReferralCodesTable,
  {
    code: z.string().trim().min(1, "referral_code_required"),
  },
)
  .omit({
    created_at: true,
    updated_at: true,
  })
  .strict();

export const userReferralCodeUpdateSchema = createUpdateSchema(
  userReferralCodesTable,
  {
    code: z.string().trim().min(1, "referral_code_required"),
  },
)
  .omit({
    auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type UserReferralCodeSelect = z.infer<
  typeof userReferralCodeSelectSchema
>;
export type UserReferralCodeInsertInput = z.infer<
  typeof userReferralCodeInsertSchema
>;
export type UserReferralCodeUpdateInput = z.infer<
  typeof userReferralCodeUpdateSchema
>;

