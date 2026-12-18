"use client";

import * as React from "react";
import type { Market, MarketResult } from "@repo/markets/types";
import { ChartsMarketList } from "./charts-market-list";
import { MarketPanelChart } from "./market-panel-chart";

export interface ChartsViewProps {
  markets: readonly Market[];
  selectedMarketId?: string;
  selectedMarketResults?: readonly MarketResult[];
  baseHref?: string;
  backHref?: string;
  heading?: string;
}

export function ChartsView({
  markets,
  selectedMarketId,
  selectedMarketResults = [],
  baseHref = "/charts",
  backHref = "/charts",
  heading = "Market Result Charts",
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
        backHref={backHref}
      />
    );
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h1 className="truncate text-base font-bold text-foreground">
          {heading}
        </h1>
      </div>

      <ChartsMarketList
        markets={markets}
        baseHref={baseHref}
      />
    </div>
  );
}
