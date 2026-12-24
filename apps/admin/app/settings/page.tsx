import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { AdminSettingsView } from "@/features/admin/settings/components/admin-settings-view";

export const metadata: Metadata = {
  title: `Settings - ${siteConfig.name} Admin`,
  description: "Configure dynamic app settings, limits, and support channels.",
};

export default function AdminSettingsPage() {
  return <AdminSettingsView />;
}
