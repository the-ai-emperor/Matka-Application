"use client";

import * as React from "react";
import { IconBuildingStore } from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { BonusItem } from "@repo/bonuses/types";
import { LiveUsersBox } from "@repo/common/components/live-users-box";
import { LiveWinningsTicker } from "@repo/common/components/live-winnings-ticker";
import { MarketCard } from "@repo/common/components/market-card";
import type { UserMarketsData } from "@repo/markets/types";
import type { LiveUsersPrediction } from "@repo/settings/live-users";
import type { UserFundsSettings } from "@repo/transactions/types";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { HomeOffersPopup } from "@/features/bonuses/components/home-offers-popup";
import { HomeQuickActions } from "./home-quick-actions";

const toSec = (t?: string): number => {
  if (!t) return 0;
  const [h, m, s] = t.split(":");
  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
};

export interface HomeMarketsFeedProps {
  initialData: UserMarketsData;
  maintenanceMode: boolean;
  livePlayersCount: number;
  livePlayersVariance: number;
  liveUsersPrediction?: LiveUsersPrediction | null;
  fundsSettings: UserFundsSettings;
  lowBalanceThreshold: number;
  referralCode?: string | null;
  siteUrl?: string;
  activeBonuses?: BonusItem[];
}

export function HomeMarketsFeed({
  initialData,
  maintenanceMode,
  livePlayersCount,
  livePlayersVariance,
  liveUsersPrediction = null,
  fundsSettings,
  lowBalanceThreshold,
  referralCode,
  siteUrl,
  activeBonuses = [],
}: HomeMarketsFeedProps) {
  const user = useAuthStore((state) => state.user);
  const isUserActive = user ? user.isActive : true;
  const isMaintenance = isUserActive && maintenanceMode;

  const [nowMs, setNowMs] = React.useState<number>(initialData.fetchedAt);
  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedMarkets = React.useMemo(() => {
    const list = [...initialData.markets];
    list.sort((a, b) => {
      const diff = toSec(a.openingTime) - toSec(b.openingTime);
      return diff !== 0
        ? diff
        : a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });
    return list;
  }, [initialData.markets]);

  const now = React.useMemo(() => new Date(nowMs), [nowMs]);

  return (
    <div className="space-y-3">
      {user && isUserActive && (
        <HomeOffersPopup
          bonuses={activeBonuses}
          userId={user.id}
        />
      )}
      <LiveWinningsTicker />
      <HomeQuickActions
        fundsSettings={fundsSettings}
        lowBalanceThreshold={lowBalanceThreshold}
        referralCode={referralCode}
        siteUrl={siteUrl}
      />
      <LiveUsersBox
        baseCount={livePlayersCount}
        variance={livePlayersVariance}
        prediction={liveUsersPrediction}
      />

      {sortedMarkets.length === 0 ? (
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
              holidays={initialData.holidays}
              result={initialData.resultsMap?.[market.id] ?? null}
              now={now}
              playHref={`/market?id=${encodeURIComponent(market.id)}`}
              chartsHref={`/charts?id=${market.id}`}
              isMaintenance={isMaintenance}
              isUserActive={isUserActive}
            />
          ))}
        </div>
      )}
    </div>
  );
}
