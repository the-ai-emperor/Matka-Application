import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getUserMarketsData } from "@repo/markets/server";
import { MarketView } from "@/features/market/components/market-view";
import { getAppBettingSettings } from "@/lib/app-settings.server";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Market Play - ${siteConfig.name}`,
  description: "Choose a game and place your market selections.",
};

interface MarketDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function MarketDetailPage({
  params,
}: MarketDetailPageProps) {
  const session = await getCurrentAuth();
  const [{ id }, marketsData, settings] = await Promise.all([
    params,
    getUserMarketsData(),
    getAppBettingSettings(session?.user.id),
  ]);

  return (
    <MarketView
      initialData={marketsData}
      selectedMarketId={id}
      maintenanceMode={settings.maintenanceMode}
      defaultBidRupees={settings.defaultBidRupees}
      minBidRupees={settings.minBidRupees}
    />
  );
}

