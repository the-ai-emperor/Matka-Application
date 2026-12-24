import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientBonusesPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Offers & Bonuses - ${siteConfig.name}`,
  description: "Active promotional bonus offers and rewards.",
};

export default function BonusesPage() {
  return <ClientBonusesPage />;
}
