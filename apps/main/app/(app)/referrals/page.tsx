import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientReferralsPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Refer & Earn - ${siteConfig.name}`,
  description: "Share your referral code and track invited friends.",
};

export default function ReferralsPage() {
  return <ClientReferralsPage />;
}
