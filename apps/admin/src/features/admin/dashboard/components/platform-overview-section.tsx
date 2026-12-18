"use client";

import * as React from "react";
import {
  IconCash,
  IconGift,
  IconReceiptRefund,
  IconScale,
} from "@tabler/icons-react";
import { formatRupees } from "@repo/transactions/utils";
import { DashboardStatsCard } from "./dashboard-stats-card";

export interface PlatformOverviewSectionProps {
  betLoss?: number;
  settlementDeduct?: number;
  bonuses?: number;
  betWinPayout?: number;
  isLoading?: boolean;
}

export function PlatformOverviewSection({
  betLoss = 0,
  settlementDeduct = 0,
  bonuses = 0,
  betWinPayout = 0,
  isLoading = false,
}: PlatformOverviewSectionProps) {
  const platformIncome = betLoss + settlementDeduct;
  const netProfitLoss = platformIncome - bonuses - betWinPayout;
  const isProfit = netProfitLoss >= 0;

  return (
    <div className="space-y-2.5">
      <h2 className="px-0.5 font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
        Platform Overview
      </h2>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <DashboardStatsCard
          title="Platform Income"
          value={formatRupees(platformIncome)}
          icon={IconCash}
          color="emerald"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Bonuses"
          value={formatRupees(bonuses)}
          icon={IconGift}
          color="violet"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Payout"
          value={formatRupees(betWinPayout)}
          icon={IconReceiptRefund}
          color="rose"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Net Profit / Loss"
          value={formatRupees(netProfitLoss)}
          icon={IconScale}
          color={isProfit ? "emerald" : "rose"}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
