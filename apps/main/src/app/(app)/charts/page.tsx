import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { getMarketChartResults, listMarkets } from "@repo/markets/server";
import { ChartsView } from "@/features/market/components/charts-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Result Charts - ${siteConfig.name}`,
  description: "Browse market result charts.",
};

interface ChartsPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function ChartsPage({ searchParams }: ChartsPageProps) {
  const { id } = await searchParams;

  const [markets, chartData] = await Promise.all([
    listMarkets(),
    id
      ? getMarketChartResults({ marketId: id, days: 365 }).catch(() => ({
          market: null,
          results: [],
        }))
      : Promise.resolve(null),
  ]);

  return (
    <ChartsView
      markets={markets}
      selectedMarketId={id}
      selectedMarketResults={chartData?.results ?? []}
    />
  );
}

