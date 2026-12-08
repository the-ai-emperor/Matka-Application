"use client";

import {
  ApplyReferrerBox,
  UserReferralsHeader,
  UserReferralsList,
} from "@repo/common/components/referral-views";
import { siteConfig } from "@repo/config";
import type { UserReferralsPageData } from "@repo/referrals/types";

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
        appName={siteConfig.name}
      />
      <ApplyReferrerBox referrerInfo={data.referrerInfo} />
      <UserReferralsList
        referrals={data.referrals}
        referralCode={data.profile.code}
        appName={siteConfig.name}
      />
    </div>
  );
}
