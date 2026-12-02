"use server";

import {
  adminListReferralsSchema,
  adminReferralIdSchema,
} from "@repo/referrals/schemas";
import * as referralsService from "@repo/referrals/server";
import { adminAction } from "@/lib/safe-action.server";

export const listReferralsAction = adminAction
  .metadata({ name: "admin.referrals.list" })
  .inputSchema(adminListReferralsSchema)
  .action(async ({ ctx, parsedInput }) => {
    return referralsService.listReferralsForAdmin(ctx.user, parsedInput);
  });

export const getReferralDetailsAction = adminAction
  .metadata({ name: "admin.referrals.get" })
  .inputSchema(adminReferralIdSchema)
  .action(async ({ ctx, parsedInput }) => {
    return referralsService.getReferralByIdForAdmin(ctx.user, parsedInput.id);
  });

