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
  settlementAdd?: number;
  betWin?: number;
  isLoading?: boolean;
}

export function PlatformOverviewSection({
  betLoss = 0,
  settlementDeduct = 0,
  bonuses = 0,
  settlementAdd = 0,
  betWin = 0,
  isLoading = false,
}: PlatformOverviewSectionProps) {
  const platformIncome = betLoss + settlementDeduct;
  const platformPayout = bonuses + settlementAdd + betWin;
  const platformBonuses = bonuses;
  const netProfitLoss = platformIncome - platformPayout;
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
          title="Platform Payout"
          value={formatRupees(platformPayout)}
          icon={IconReceiptRefund}
          color="rose"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Platform Bonuses"
          value={formatRupees(platformBonuses)}
          icon={IconGift}
          color="violet"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Net Profit & Loss"
          value={formatRupees(netProfitLoss)}
          icon={IconScale}
          color={isProfit ? "emerald" : "rose"}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
