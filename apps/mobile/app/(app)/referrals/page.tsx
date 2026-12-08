import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileReferralsView } from "@/features/referrals/components/mobile-referrals-view";

export const metadata: Metadata = {
  title: `Referral Network - ${siteConfig.name}`,
  description: "View your referral code and invited friends.",
};

export default function MobileReferralsPage() {
  return <MobileReferralsView />;
}

