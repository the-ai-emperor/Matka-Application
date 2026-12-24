import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminMarketsPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Markets - ${siteConfig.name} Admin`,
  description: "Configure market schedules, holidays, and active status.",
};

export default function AdminMarketsPage() {
  return <ClientAdminMarketsPage />;
}
