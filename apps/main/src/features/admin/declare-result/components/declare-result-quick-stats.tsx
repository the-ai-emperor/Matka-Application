"use client";

import * as React from "react";
import type { PreviewResultStats } from "@repo/markets/types";

export interface DeclareResultQuickStatsProps {
  stats: PreviewResultStats;
}

export function DeclareResultQuickStats({
  stats,
}: DeclareResultQuickStatsProps) {
  const netMargin = stats.totalInflow - stats.totalPayout;
  const isProfit = netMargin >= 0;
  const inflowRupees = Number(stats.totalInflow).toLocaleString("en-IN");
  const payoutRupees = Number(stats.totalPayout).toLocaleString("en-IN");
  const marginRupees = Math.abs(Number(netMargin)).toLocaleString("en-IN");

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      <div className="rounded-lg border border-primary/40 bg-card p-2.5 shadow-2xs">
        <span className="block text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
          Total Bets
        </span>
        <div className="mt-0.5 font-mono text-base font-bold text-foreground">
          {stats.totalBetsCount}
        </div>
      </div>

      <div className="rounded-lg border border-primary/40 bg-card p-2.5 shadow-2xs">
        <span className="block text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
          Total Inflow
        </span>
        <div className="mt-0.5 font-mono text-base font-bold text-foreground">
          ₹{inflowRupees}
        </div>
      </div>

      <div className="rounded-lg border border-primary/40 bg-card p-2.5 shadow-2xs">
        <span className="block text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
          Total Payout
        </span>
        <div className="mt-0.5 font-mono text-base font-bold text-purple-400">
          ₹{payoutRupees}
        </div>
      </div>

      <div className="rounded-lg border border-primary/40 bg-card p-2.5 shadow-2xs">
        <span className="block text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
          Net {isProfit ? "Profit" : "Loss"}
        </span>
        <div
          className={`mt-0.5 font-mono text-base font-black ${
            isProfit ? "text-emerald-500" : "text-rose-500"
          }`}
        >
          {isProfit ? "+" : "-"}₹{marginRupees}
        </div>
      </div>
    </div>
  );
}

