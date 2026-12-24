import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientAdminGameRatesPage } from "@/features/admin/components/admin-page-loaders";

export const metadata: Metadata = {
  title: `Game Rates - ${siteConfig.name} Admin`,
  description: "Configure payout multipliers for market games.",
};

export default function AdminGameRatesPage() {
  return <ClientAdminGameRatesPage />;
}
