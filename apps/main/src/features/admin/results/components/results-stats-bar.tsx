"use client";

import * as React from "react";
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconCoins,
  IconUsers,
} from "@tabler/icons-react";
import { Card, CardContent } from "@repo/ui/components/ui/card";

export interface ResultsStatsBarProps {
  totalBets: number;
  totalInflow: number;
  totalPayout: number;
  uniqueUsers: number;
}

export function ResultsStatsBar({
  totalBets,
  totalInflow,
  totalPayout,
  uniqueUsers,
}: ResultsStatsBarProps) {
  const netMargin = totalInflow - totalPayout;
  const marginPercent =
    totalInflow > 0 ? Math.round((netMargin / totalInflow) * 100) : 0;
  const isPositive = netMargin >= 0;

  const inflowRupees = totalInflow.toLocaleString("en-IN");
  const payoutRupees = totalPayout.toLocaleString("en-IN");
  const marginRupees = Math.abs(netMargin).toLocaleString("en-IN");

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Card className="border-border/60 bg-card shadow-xs">
        <CardContent className="space-y-1 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Platform Inflow</span>
            <IconArrowDownRight className="size-4 text-emerald-500" />
          </div>
          <div className="font-mono text-lg font-bold text-foreground">
            ₹{inflowRupees}
          </div>
          <span className="block text-[11px] text-muted-foreground">
            {totalBets} total bets placed
          </span>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card shadow-xs">
        <CardContent className="space-y-1 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Player Payout</span>
            <IconArrowUpRight className="size-4 text-rose-500" />
          </div>
          <div className="font-mono text-lg font-bold text-rose-500">
            ₹{payoutRupees}
          </div>
          <span className="block text-[11px] text-muted-foreground">
            Won by players
          </span>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card shadow-xs">
        <CardContent className="space-y-1 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Net Margin</span>
            <IconCoins
              className={`size-4 ${isPositive ? "text-emerald-500" : "text-destructive"}`}
            />
          </div>
          <div
            className={`font-mono text-lg font-bold ${isPositive ? "text-emerald-500" : "text-destructive"}`}
          >
            {isPositive ? "" : "-"}₹{marginRupees}
          </div>
          <span className="block text-[11px] text-muted-foreground">
            {marginPercent}% margin
          </span>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card shadow-xs">
        <CardContent className="space-y-1 p-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Players</span>
            <IconUsers className="size-4 text-primary" />
          </div>
          <div className="font-mono text-lg font-bold text-foreground">
            {uniqueUsers}
          </div>
          <span className="block text-[11px] text-muted-foreground">
            Participated on date
          </span>
        </CardContent>
      </Card>
    </div>
  );
}

