"use client";

import * as React from "react";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconClockHour4,
  IconScale,
} from "@tabler/icons-react";
import { formatRupees } from "@repo/transactions/utils";
import { DashboardStatsCard } from "./dashboard-stats-card";

export interface FundsOverviewSectionProps {
  totalDeposit?: number;
  totalWithdrawal?: number;
  pendingWithdrawal?: number;
  isLoading?: boolean;
}

export function FundsOverviewSection({
  totalDeposit = 0,
  totalWithdrawal = 0,
  pendingWithdrawal = 0,
  isLoading = false,
}: FundsOverviewSectionProps) {
  const netProfitLoss = totalDeposit - totalWithdrawal;
  const isNetProfitPositive = netProfitLoss >= 0;

  return (
    <div className="space-y-2.5">
      <h2 className="px-0.5 font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
        Funds Overview
      </h2>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <DashboardStatsCard
          title="Total Deposit"
          value={formatRupees(totalDeposit)}
          icon={IconArrowDownLeft}
          color="sky"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Total Withdrawal"
          value={formatRupees(totalWithdrawal)}
          icon={IconArrowUpRight}
          color="violet"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Pending Withdrawal"
          value={formatRupees(pendingWithdrawal)}
          icon={IconClockHour4}
          color="amber"
          isLoading={isLoading}
        />

        <DashboardStatsCard
          title="Net Profit / Loss"
          value={formatRupees(netProfitLoss)}
          icon={IconScale}
          color={isNetProfitPositive ? "emerald" : "rose"}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
