import { z } from "zod";
import { referralStatusValues } from "@repo/database/enums/referral_status";

export const adminListReferralsSchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    status: z.enum(["all", ...referralStatusValues]).default("all"),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    sortBy: z
      .enum([
        "created_at",
        "referral_code",
        "status",
        "referrerName",
        "referredUserName",
      ])
      .default("created_at"),
    sortDirection: z.enum(["asc", "desc"]).default("desc"),
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(100).default(25),
  })
  .strict();

export type AdminListReferralsInput = z.infer<typeof adminListReferralsSchema>;

export const adminReferralIdSchema = z
  .object({
    id: z.string().uuid("Invalid referral ID"),
  })
  .strict();

export const completeSignupReferralSchema = z
  .object({
    authId: z.string().uuid("Invalid user ID"),
    referralCode: z.string().trim().max(32).optional(),
  })
  .strict();

export type CompleteSignupReferralInput = z.infer<
  typeof completeSignupReferralSchema
>;

