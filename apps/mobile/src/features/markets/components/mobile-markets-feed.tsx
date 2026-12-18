"use client";

import * as React from "react";
import { IconBuildingStore } from "@tabler/icons-react";
import { LiveUsersBox } from "@repo/common/components/live-users-box";
import { MarketCard } from "@repo/common/components/market-card";
import { siteConfig } from "@repo/config";
import type { UserMarketsData } from "@repo/markets/types";
import type { LiveUsersPrediction } from "@repo/settings/live-users";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import {
  fetchMobileMarketsApi,
  fetchMobilePublicSettingsApi,
} from "@/lib/mobile-api";

const POLL_INTERVAL_MS = 20_000;
const CLOCK_INTERVAL_MS = 15_000;

const toSec = (t?: string): number => {
  if (!t) return 0;
  const [h, m, s] = t.split(":");
  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
};

export function MobileMarketsFeed() {
  const [data, setData] = React.useState<UserMarketsData | null>(null);
  const [liveCount, setLiveCount] = React.useState<number>(1000);
  const [liveVariance, setLiveVariance] = React.useState<number>(50);
  const [livePrediction, setLivePrediction] =
    React.useState<LiveUsersPrediction | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [nowMs, setNowMs] = React.useState<number>(() => Date.now());

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadMarkets = (signal?: AbortSignal) => {
      void fetchMobileMarketsApi(signal)
        .then((res) => {
          if (!active) return;
          setData(res);
          setNowMs(res.fetchedAt || Date.now());
          setErrorMessage(null);
        })
        .catch((err: unknown) => {
          if (
            !active ||
            (err instanceof DOMException && err.name === "AbortError")
          ) {
            return;
          }
          setErrorMessage("Unable to load market results.");
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    };

    loadMarkets(controller.signal);

    void fetchMobilePublicSettingsApi(controller.signal)
      .then((res) => {
        if (!active) return;
        const count = res.settings.live_online_players_count;
        const variance = res.settings.live_online_players_variance;
        if (typeof count === "number" && count > 0) setLiveCount(count);
        if (typeof variance === "number" && variance > 0)
          setLiveVariance(variance);
        if (res.liveUsersPrediction) {
          setLivePrediction(res.liveUsersPrediction);
        }
      })
      .catch(() => {
        // Ignore settings failure and keep defaults
      });

    const pollTimer = window.setInterval(() => {
      loadMarkets();
    }, POLL_INTERVAL_MS);

    const clockTimer = window.setInterval(() => {
      setNowMs(Date.now());
    }, CLOCK_INTERVAL_MS);

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(pollTimer);
      window.clearInterval(clockTimer);
    };
  }, []);

  const sortedMarkets = React.useMemo(() => {
    const list = [...(data?.markets ?? [])];
    list.sort((a, b) => {
      const diff = toSec(a.openingTime) - toSec(b.openingTime);
      return diff !== 0
        ? diff
        : a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });
    return list;
  }, [data?.markets]);

  const now = React.useMemo(() => new Date(nowMs), [nowMs]);

  return (
    <div className="space-y-3">
      <LiveUsersBox
        baseCount={liveCount}
        variance={liveVariance}
        prediction={livePrediction}
        predictionRefreshUrl={`${siteConfig.apps.mainUrl}/api/v1/live-users`}
      />

      {isLoading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-28 w-full rounded-xl"
            />
          ))}
        </div>
      ) : errorMessage && !data ? (
        <Card className="border-border/70 shadow-xs">
          <CardContent className="flex min-h-40 flex-col items-center justify-center space-y-1.5 p-5 text-center">
            <div className="rounded-full bg-muted/60 p-2.5 text-muted-foreground">
              <IconBuildingStore className="size-5" />
            </div>
            <p className="text-xs font-semibold text-foreground">
              {errorMessage}
            </p>
          </CardContent>
        </Card>
      ) : sortedMarkets.length === 0 ? (
        <Card className="border-border/70 shadow-xs">
          <CardContent className="flex min-h-40 flex-col items-center justify-center space-y-1.5 p-5 text-center">
            <div className="rounded-full bg-muted/60 p-2.5 text-muted-foreground">
              <IconBuildingStore className="size-5" />
            </div>
            <p className="text-xs font-semibold text-foreground">
              No markets found
            </p>
            <p className="max-w-xs text-[11px] text-muted-foreground">
              No active markets available.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sortedMarkets.map((market) => (
            <MarketCard
              key={market.id}
              market={market}
              holidays={data?.holidays ?? []}
              result={data?.resultsMap?.[market.id] ?? null}
              now={now}
              chartsHref={`/charts?id=${encodeURIComponent(market.id)}`}
              showPlayAction={false}
              isMaintenance={false}
              isUserActive={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}
