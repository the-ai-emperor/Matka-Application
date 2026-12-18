"use client";

import * as React from "react";
import type { MarketBetWithDetails } from "@repo/markets/types";
import type { PendingMarketItem } from "../data/dummy-dashboard-data";
import { DashboardPendingMarkets } from "./dashboard-pending-markets";
import { DashboardRecentMainBids } from "./dashboard-recent-main-bids";

export interface DashboardBidsAndPendingResultsProps {
  recentBets: MarketBetWithDetails[];
  pendingMarkets: PendingMarketItem[];
  isBetsLoading?: boolean;
  isMarketsLoading?: boolean;
  onUpdateBet: (updated: MarketBetWithDetails) => void;
  onDeleteBet: (betId: string) => void;
}

export function DashboardBidsAndPendingResults({
  recentBets,
  pendingMarkets,
  isBetsLoading = false,
  isMarketsLoading = false,
  onUpdateBet,
  onDeleteBet,
}: DashboardBidsAndPendingResultsProps) {
  return (
    <div className="space-y-2.5">
      <h2 className="px-0.5 font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
        Live Market Operations
      </h2>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <DashboardRecentMainBids
          bets={recentBets}
          isLoading={isBetsLoading}
          onUpdateBet={onUpdateBet}
          onDeleteBet={onDeleteBet}
        />

        <DashboardPendingMarkets
          pendingMarkets={pendingMarkets}
          isLoading={isMarketsLoading}
        />
      </div>
    </div>
  );
}
