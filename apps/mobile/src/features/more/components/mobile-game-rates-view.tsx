"use client";

import * as React from "react";
import { GameRatesView } from "@repo/common/components/game-rates-view";
import type { GameRate, Market } from "@repo/markets/types";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import {
  fetchMobileDefaultGameRatesApi,
  fetchMobileMarketsApi,
} from "@/lib/mobile-api";

export function MobileGameRatesView() {
  const [markets, setMarkets] = React.useState<Market[]>([]);
  const [rates, setRates] = React.useState<GameRate[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void Promise.all([
      fetchMobileMarketsApi(controller.signal).catch(() => null),
      fetchMobileDefaultGameRatesApi(controller.signal).catch(() => null),
    ])
      .then(([marketsRes, defaultRatesRes]) => {
        if (!active) return;
        if (marketsRes) {
          setMarkets(marketsRes.markets);
          setRates(
            marketsRes.rates.length > 0
              ? marketsRes.rates
              : (defaultRatesRes?.rates ?? []),
          );
        } else if (defaultRatesRes) {
          setRates(defaultRatesRes.rates);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-40 rounded" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <GameRatesView
      markets={markets}
      rates={rates}
    />
  );
}
