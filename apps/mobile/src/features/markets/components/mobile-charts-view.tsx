"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ChartsView } from "@repo/common/components/charts-view";
import type { Market, MarketResult } from "@repo/markets/types";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { fetchMobileChartsApi } from "@/lib/mobile-api";

export function MobileChartsView() {
  const searchParams = useSearchParams();
  const marketId = searchParams.get("id")?.trim() || undefined;

  const [markets, setMarkets] = React.useState<Market[]>([]);
  const [results, setResults] = React.useState<MarketResult[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setIsLoading(true);

    void fetchMobileChartsApi(marketId, controller.signal)
      .then((res) => {
        if (!active) return;
        setMarkets(res.markets);
        setResults(res.results);
      })
      .catch(() => {
        // Keep empty list/results if fetch fails
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [marketId]);

  if (isLoading && markets.length === 0) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-7 w-40 rounded" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <ChartsView
      markets={markets}
      selectedMarketId={marketId}
      selectedMarketResults={results}
      baseHref="/charts"
      backHref="/charts"
      heading="Result Charts"
    />
  );
}

