import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getUserReferralSummary } from "@repo/referrals/server";
import { ProfileView } from "@/features/profile/components/profile-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Profile - ${siteConfig.name}`,
  description: `Manage your ${siteConfig.name} account, referrals, and security.`,
};

export default async function ProfilePage() {
  const session = await getCurrentAuth();
  const initialReferralSummary = session?.user
    ? await getUserReferralSummary(session.user.id)
    : null;

  return (
    <ProfileView
      initialReferralSummary={initialReferralSummary}
      siteUrl={siteConfig.url}
    />
  );
}
