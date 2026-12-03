import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { listMarkets } from "@repo/markets/server";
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
  const [{ id }, markets] = await Promise.all([searchParams, listMarkets()]);

  return (
    <ChartsView
      markets={markets}
      selectedMarketId={id}
    />
  );
}
