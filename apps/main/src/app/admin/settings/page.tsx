import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { listSettingsForAdmin } from "@repo/settings/server";
import { AdminSettingsView } from "@/features/admin/settings/components/admin-settings-view";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Settings - ${siteConfig.name} Admin`,
  description:
    "Configure dynamic app settings, limits, and support channels.",
};

export default async function AdminSettingsPage() {
  const session = await getCurrentAuth();
  const initialSettings =
    session?.user.userType === "admin"
      ? await listSettingsForAdmin(session.user)
      : null;

  return <AdminSettingsView initialSettings={initialSettings} />;
}
