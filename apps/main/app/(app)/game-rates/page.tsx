import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { ClientGameRatesPage } from "@/features/app/components/main-page-loaders";

export const metadata: Metadata = {
  title: `Game Rates - ${siteConfig.name}`,
  description: "View standard and market game payout rates.",
};

export default function GameRatesPage() {
  return <ClientGameRatesPage />;
}
