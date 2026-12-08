import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getUserMarketsData } from "@repo/markets/server";
import { MarketView } from "@/features/market/components/market-view";
import { getAppBettingSettings } from "@/lib/app-settings.server";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Market Play - ${siteConfig.name}`,
  description: "Choose your numbers and submit your market play.",
};

interface MarketGamePageProps {
  params: Promise<{ id: string; game_name: string }>;
}

export default async function MarketGamePage({ params }: MarketGamePageProps) {
  const session = await getCurrentAuth();
  const [{ id, game_name }, marketsData, settings] = await Promise.all([
    params,
    getUserMarketsData(),
    getAppBettingSettings(session?.user.id),
  ]);

  return (
    <MarketView
      initialData={marketsData}
      selectedMarketId={id}
      selectedGame={game_name}
      maintenanceMode={settings.maintenanceMode}
      defaultBidRupees={settings.defaultBidRupees}
      minBidRupees={settings.minBidRupees}
    />
  );
}
