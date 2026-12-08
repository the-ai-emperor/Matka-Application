import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { MobileGameRatesView } from "@/features/more/components/mobile-game-rates-view";

export const metadata: Metadata = {
  title: `Game Rates - ${siteConfig.name}`,
  description: "Explore standard and market game rates.",
};

export default function MobileGameRatesPage() {
  return <MobileGameRatesView />;
}

