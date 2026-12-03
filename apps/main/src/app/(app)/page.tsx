import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getUserMarketsData } from "@repo/markets/server";
import { HomeMarketsFeed } from "@/features/market/components/home-markets-feed";
import { getAppBettingSettings } from "@/lib/app-settings.server";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${siteConfig.name} - Home`,
  description: "Live markets, timings, and play options.",
};

export default async function HomePage() {
  const session = await getCurrentAuth();
  const [marketsData, settings] = await Promise.all([
    getUserMarketsData(),
    getAppBettingSettings(session?.user.id),
  ]);

  return (
    <HomeMarketsFeed
      initialData={marketsData}
      maintenanceMode={settings.maintenanceMode}
      livePlayersCount={settings.liveOnlinePlayersCount}
      livePlayersVariance={settings.liveOnlinePlayersVariance}
    />
  );
}
