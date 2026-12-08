import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getUserReferralsPageData } from "@repo/referrals/server";
import { UserReferralsView } from "@/features/referrals/components/user-referrals-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Refer & Earn - ${siteConfig.name}`,
  description: "Share your referral code and track invited friends.",
};

export default async function ReferralsPage() {
  const session = await getCurrentAuth();
  if (!session?.user) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Please sign in to access your referral program and invite friends.
      </div>
    );
  }

  const data = await getUserReferralsPageData(session.user.id);
  return (
    <UserReferralsView
      data={data}
      siteUrl={siteConfig.url}
    />
  );
}
