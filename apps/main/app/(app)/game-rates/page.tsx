import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getUserMarketsData } from "@repo/markets/server";
import { GameRatesView } from "@/features/more/components/game-rates-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Game Rates - ${siteConfig.name}`,
  description: "View standard and market game payout rates.",
};

export default async function GameRatesPage() {
  const data = await getUserMarketsData();
  return (
    <GameRatesView
      markets={data.markets}
      rates={data.rates}
    />
  );
}
