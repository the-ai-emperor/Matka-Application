import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import type { AdminListReferralsInput } from "@repo/referrals/schemas";
import type {
  AdminReferralItem,
  AdminReferralsListResult,
} from "@repo/referrals/types";
import { adminApiRequest, toAdminActionOutcome } from "@/lib/api-client";

export function listReferralsAction(
  input: AdminListReferralsInput,
): Promise<SafeActionOutcome<AdminReferralsListResult>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminReferralsListResult>("/api/v1/admin/referrals/list", {
      method: "POST",
      body: input,
    }),
  );
}

export function getReferralDetailsAction(input: {
  id: string;
}): Promise<SafeActionOutcome<AdminReferralItem>> {
  return toAdminActionOutcome(() =>
    adminApiRequest<AdminReferralItem>("/api/v1/admin/referrals/get", {
      method: "POST",
      body: input,
    }),
  );
}
