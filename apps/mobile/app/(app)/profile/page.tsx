import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileProfileView } from "@/features/profile/components/mobile-profile-view";

export const metadata: Metadata = {
  title: `My Profile - ${siteConfig.name}`,
  description: `Manage your ${siteConfig.name} profile and security.`,
};

export default function MobileProfilePage() {
  return <MobileProfileView />;
}

