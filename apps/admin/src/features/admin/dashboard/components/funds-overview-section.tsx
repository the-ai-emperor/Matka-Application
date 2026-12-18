"use client";

import * as React from "react";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconScale,
} from "@tabler/icons-react";
import { formatRupees } from "@repo/transactions/utils";
import { DashboardStatsCard } from "./dashboard-stats-card";

export interface FundsOverviewSectionProps {
  totalDeposit?: number;
  totalWithdrawal?: number;
  isLoading?: boolean;
}

export function FundsOverviewSection({
  totalDeposit = 0,
  totalWithdrawal = 0,
  isLoading = false,
}: FundsOverviewSectionProps) {
  const netProfit = totalDeposit - totalWithdrawal;
  const isNetProfitPositive = netProfit >= 0;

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
          title="Net Profit"
          value={formatRupees(netProfit)}
          icon={IconScale}
          color={isNetProfitPositive ? "emerald" : "rose"}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
