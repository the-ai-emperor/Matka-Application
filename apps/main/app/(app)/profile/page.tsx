import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientProfilePage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Profile - ${siteConfig.name}`,
  description: `Manage your ${siteConfig.name} account, referrals, and security.`,
};

export default function ProfilePage() {
  return <ClientProfilePage />;
}
