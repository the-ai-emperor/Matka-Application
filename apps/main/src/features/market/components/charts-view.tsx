"use client";

import * as React from "react";
import { ChartsMarketList } from "@repo/common/components/charts-market-list";
import { MarketPanelChart } from "@repo/common/components/market-panel-chart";
import type { Market, MarketResult } from "@repo/markets/types";

export interface ChartsViewProps {
  markets: readonly Market[];
  selectedMarketId?: string;
  selectedMarketResults?: readonly MarketResult[];
}

export function ChartsView({
  markets,
  selectedMarketId,
  selectedMarketResults = [],
}: ChartsViewProps) {
  const selectedMarket = React.useMemo(
    () => markets.find((m) => m.id === selectedMarketId),
    [markets, selectedMarketId],
  );

  if (selectedMarketId && selectedMarket) {
    return (
      <MarketPanelChart
        marketName={selectedMarket.name}
        results={selectedMarketResults}
        backHref="/charts"
      />
    );
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h1 className="truncate text-base font-bold text-foreground">
          Past Result Charts
        </h1>
      </div>

      <ChartsMarketList
        markets={markets}
        baseHref="/charts"
      />
    </div>
  );
}
