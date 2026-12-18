"use client";

import * as React from "react";
import {
  IconCash,
  IconClock,
  IconTicket,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";
import type { BetStats } from "@repo/markets/types";
import { formatRupees, formatRupeesNumber } from "@repo/transactions/utils";
import { DashboardStatsCard } from "./dashboard-stats-card";

export interface MarketOverviewSectionProps {
  title: string;
  stats?: BetStats | null;
  isLoading?: boolean;
}

export function MarketOverviewSection({
  title,
  stats,
  isLoading = false,
}: MarketOverviewSectionProps) {
  const totalBets = stats?.totalCount ?? 0;
  const totalProfit = stats?.lossStake ?? 0;
  const totalLoss = stats?.totalWin ?? 0;
  const netProfit = totalProfit - totalLoss;
  const pendingAmount = stats?.pendingStake ?? 0;

  const isNetProfitPositive = netProfit >= 0;

  return (
    <div className="space-y-2.5">
      <h2 className="px-0.5 font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
        {title}
      </h2>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        <DashboardStatsCard
          title="Total Bets"
          value={formatRupeesNumber(totalBets)}
          icon={IconTicket}
          color="sky"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Total Profit"
          value={formatRupees(totalProfit)}
          icon={IconTrendingUp}
          color="emerald"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Total Loss"
          value={formatRupees(totalLoss)}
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
          title="Net Profit & Loss"
          value={formatRupees(netProfit)}
          icon={IconCash}
          color={isNetProfitPositive ? "emerald" : "rose"}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
