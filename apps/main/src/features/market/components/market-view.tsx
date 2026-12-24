"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import {
  gameTypeValues,
  type GameType,
  type UserMarketsData,
} from "@repo/markets/types";
import {
  computeMarketStatus,
  getSessionAvailability,
  isMarketRunning,
  isPreOpenOnlyGame,
  resolveEffectiveRate,
} from "@repo/markets/utils";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { MarketClosedCard } from "./market-closed-card";
import { MarketGamesGrid } from "./market-games-grid";

function GameViewSkeleton() {
  return (
    <div className="space-y-3 p-1">
      <Skeleton className="h-14 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

const FullSangamGameView = dynamic(
  () =>
    import("./games/full-sangam-game-view").then(
      (mod) => mod.FullSangamGameView,
    ),
  { ssr: false, loading: () => <GameViewSkeleton /> },
);
const HalfSangamGameView = dynamic(
  () =>
    import("./games/half-sangam-game-view").then(
      (mod) => mod.HalfSangamGameView,
    ),
  { ssr: false, loading: () => <GameViewSkeleton /> },
);
const JodiGameView = dynamic(
  () => import("./games/jodi-game-view").then((mod) => mod.JodiGameView),
  { ssr: false, loading: () => <GameViewSkeleton /> },
);
const PannaGameView = dynamic(
  () => import("./games/panna-game-view").then((mod) => mod.PannaGameView),
  { ssr: false, loading: () => <GameViewSkeleton /> },
);
const SingleAnkGameView = dynamic(
  () =>
    import("./games/single-ank-game-view").then(
      (mod) => mod.SingleAnkGameView,
    ),
  { ssr: false, loading: () => <GameViewSkeleton /> },
);

export interface MarketViewProps {
  initialData: UserMarketsData;
  selectedMarketId?: string;
  selectedGame?: string;
  maintenanceMode: boolean;
  defaultBidRupees: number;
  minBidRupees: number;
}

function normalizeGameSlug(value?: string): GameType | undefined {
  if (!value) return undefined;
  const canonical = value.replace(/-/g, "_");
  return (gameTypeValues as readonly string[]).includes(canonical)
    ? (canonical as GameType)
    : undefined;
}

export function MarketView({
  initialData,
  selectedMarketId,
  selectedGame,
  maintenanceMode,
  defaultBidRupees,
  minBidRupees,
}: MarketViewProps) {
  const user = useAuthStore((state) => state.user);
  const [nowMs, setNowMs] = React.useState<number>(initialData.fetchedAt);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const isAccountInactive = user ? !user.isActive : false;

  if (maintenanceMode) {
    return (
      <MarketClosedCard
        title="Maintenance Mode Active"
        description="Market play is paused for system updates."
      />
    );
  }

  if (isAccountInactive) {
    return (
      <MarketClosedCard
        title="Account Inactive"
        description="Contact support to restore access."
      />
    );
  }

  const market = selectedMarketId
    ? initialData.markets.find((m) => m.id === selectedMarketId)
    : undefined;

  if (!market) {
    return (
      <MarketClosedCard
        title="Market Not Found"
        description="The requested market could not be loaded."
      />
    );
  }

  const now = new Date(nowMs);
  const todayResult = initialData.resultsMap?.[market.id] ?? null;
  const computed = computeMarketStatus(
    market,
    initialData.holidays,
    todayResult,
    now,
  );
  const running = isMarketRunning(computed.status);

  if (!running) {
    return (
      <MarketClosedCard
        market={market}
        statusInfo={computed}
      />
    );
  }

  if (!selectedGame) {
    return (
      <MarketGamesGrid
        market={market}
        computedStatus={computed}
        rates={initialData.rates}
      />
    );
  }

  const normalizedGame = normalizeGameSlug(selectedGame);

  if (!normalizedGame) {
    return (
      <MarketClosedCard
        market={market}
        statusInfo={computed}
        title="Game Not Found"
        description="Invalid game option."
        backHref={`/market?id=${encodeURIComponent(market.id)}`}
      />
    );
  }

  const availability = getSessionAvailability(
    market,
    initialData.holidays,
    now,
    todayResult,
  );

  if (isPreOpenOnlyGame(normalizedGame) && computed.status === "opened") {
    return (
      <MarketClosedCard
        market={market}
        statusInfo={computed}
        title="Game Closed For Today"
        description="Jodi and Sangam bets can only be placed before market open time."
        backHref={`/market?id=${encodeURIComponent(market.id)}`}
      />
    );
  }

  const rateInfo = resolveEffectiveRate(
    initialData.rates,
    normalizedGame,
    market.id,
  );

  switch (normalizedGame) {
    case "single_ank":
      return (
        <SingleAnkGameView
          market={market}
          rateInfo={rateInfo}
          availability={availability}
          defaultBidRupees={defaultBidRupees}
          minBidRupees={minBidRupees}
        />
      );
    case "jodi":
      return (
        <JodiGameView
          market={market}
          rateInfo={rateInfo}
          defaultBidRupees={defaultBidRupees}
          minBidRupees={minBidRupees}
        />
      );
    case "single_panna":
    case "double_panna":
    case "triple_panna":
      return (
        <PannaGameView
          gameKind={normalizedGame}
          market={market}
          rateInfo={rateInfo}
          availability={availability}
          defaultBidRupees={defaultBidRupees}
          minBidRupees={minBidRupees}
        />
      );
    case "half_sangam":
      return (
        <HalfSangamGameView
          market={market}
          rateInfo={rateInfo}
          defaultBidRupees={defaultBidRupees}
          minBidRupees={minBidRupees}
        />
      );
    case "full_sangam":
      return (
        <FullSangamGameView
          market={market}
          rateInfo={rateInfo}
          defaultBidRupees={defaultBidRupees}
          minBidRupees={minBidRupees}
        />
      );
  }
}
