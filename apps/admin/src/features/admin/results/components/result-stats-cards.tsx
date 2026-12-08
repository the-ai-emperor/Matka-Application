"use client";

import * as React from "react";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";
import type { ResultDetailsStats } from "@repo/markets/types";
import { Card, CardContent } from "@repo/ui/components/ui/card";

export interface ResultStatsCardsProps {
  stats?: ResultDetailsStats | null;
  isLoading?: boolean;
}

export function ResultStatsCards({ stats, isLoading }: ResultStatsCardsProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse rounded-xl border border-border/60 bg-muted/20"
          />
        ))}
      </div>
    );
  }

  const netMargin = stats.totalInflow - stats.totalPayout;
  const inflowRupees = stats.totalInflow.toLocaleString("en-IN");
  const payoutRupees = stats.totalPayout.toLocaleString("en-IN");
  const absMarginRupees = Math.abs(netMargin).toLocaleString("en-IN");
  const isZero = netMargin === 0;
  const isPositive = netMargin > 0;

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
      <Card
        className="border-blue-500/30 bg-blue-500/4 shadow-xs"
        size="sm"
      >
        <CardContent className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <span className="block truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Total Inflow
            </span>
            <div className="truncate font-mono text-lg font-bold text-foreground sm:text-xl">
              ₹{inflowRupees}
            </div>
          </div>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-500">
            <IconArrowDownLeft className="size-4" />
          </div>
        </CardContent>
      </Card>

      <Card
        className="border-rose-500/30 bg-rose-500/[0.04] shadow-xs"
        size="sm"
      >
        <CardContent className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <span className="block truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Total Payouts
            </span>
            <div className="truncate font-mono text-lg font-bold text-rose-500 sm:text-xl">
              ₹{payoutRupees}
            </div>
          </div>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500">
            <IconArrowUpRight className="size-4" />
          </div>
        </CardContent>
      </Card>

      <Card
        size="sm"
        className={
          isZero || isPositive
            ? "border-emerald-500/30 bg-emerald-500/[0.04] shadow-xs"
            : "border-destructive/30 bg-destructive/[0.04] shadow-xs"
        }
      >
        <CardContent className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <span className="block truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Net Margin
            </span>
            <div
              className={`truncate font-mono text-lg font-bold sm:text-xl ${
                isZero || isPositive ? "text-emerald-500" : "text-destructive"
              }`}
            >
              {isZero
                ? "₹0"
                : isPositive
                  ? `+₹${absMarginRupees}`
                  : `-₹${absMarginRupees}`}
            </div>
          </div>
          <div
            className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
              isZero || isPositive
                ? "bg-emerald-500/15 text-emerald-500"
                : "bg-destructive/15 text-destructive"
            }`}
          >
            {isZero || isPositive ? (
              <IconTrendingUp className="size-4" />
            ) : (
              <IconTrendingDown className="size-4" />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
