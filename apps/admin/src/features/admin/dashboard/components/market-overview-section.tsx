"use client";

import * as React from "react";
import {
  IconCash,
  IconClock,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";
import type { BetStats } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { DashboardStatsCard } from "./dashboard-stats-card";

export interface MarketOverviewSectionProps {
  title?: string;
  stats?: BetStats | null;
  isLoading?: boolean;
}

export function MarketOverviewSection({
  title = "Market Overview",
  stats,
  isLoading = false,
}: MarketOverviewSectionProps) {
  const totalEarning = stats?.lossStake ?? 0;
  const totalPayout = stats?.potentialWinPayout ?? 0;
  const pendingAmount = stats?.pendingStake ?? 0;
  const netProfitLoss = totalEarning - totalPayout;

  const isNetProfitPositive = netProfitLoss >= 0;

  return (
    <div className="space-y-2.5">
      <h2 className="px-0.5 font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
        {title}
      </h2>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <DashboardStatsCard
          title="Total Earning"
          value={formatRupees(totalEarning)}
          icon={IconTrendingUp}
          color="emerald"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Total Payout"
          value={formatRupees(totalPayout)}
          icon={IconTrendingDown}
          color="rose"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Pending Amount"
          value={formatRupees(pendingAmount)}
          icon={IconClock}
          color="amber"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Net Profit / Loss"
          value={formatRupees(netProfitLoss)}
          icon={IconCash}
          color={isNetProfitPositive ? "emerald" : "rose"}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
