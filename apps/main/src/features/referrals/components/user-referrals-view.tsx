"use client";

import type { UserReferralsPageData } from "@repo/referrals/types";
import { ApplyReferrerBox } from "./apply-referrer-box";
import { UserReferralsHeader } from "./user-referrals-header";
import { UserReferralsList } from "./user-referrals-list";

export function UserReferralsView({
  data,
  siteUrl,
}: {
  data: UserReferralsPageData;
  siteUrl: string;
}) {
  return (
    <div className="space-y-4 pb-6">
      <UserReferralsHeader
        profile={data.profile}
        siteUrl={siteUrl}
      />
      <ApplyReferrerBox referrerInfo={data.referrerInfo} />
      <UserReferralsList
        referrals={data.referrals}
        referralCode={data.profile.code}
      />
    </div>
  );
}
