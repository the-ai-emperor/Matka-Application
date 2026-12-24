import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminSettingsPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Settings - ${siteConfig.name} Admin`,
  description: "Configure dynamic app settings, limits, and support channels.",
};

export default function AdminSettingsPage() {
  return <ClientAdminSettingsPage />;
}
