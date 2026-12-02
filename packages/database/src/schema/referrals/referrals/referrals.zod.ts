import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { z } from "zod";
import { referralsTable } from "./referrals.table";

export const referralSelectSchema = createSelectSchema(referralsTable);

export const referralInsertSchema = createInsertSchema(referralsTable, {
  referral_code: z.string().trim().min(1, "referral_code_required"),
})
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export const referralUpdateSchema = createUpdateSchema(referralsTable, {
  referral_code: z.string().trim().min(1, "referral_code_required"),
})
  .omit({
    id: true,
    referrer_id: true,
    referred_auth_id: true,
    created_at: true,
    updated_at: true,
  })
  .strict();

export type ReferralSelect = z.infer<typeof referralSelectSchema>;
export type ReferralInsertInput = z.infer<typeof referralInsertSchema>;
export type ReferralUpdateInput = z.infer<typeof referralUpdateSchema>;

