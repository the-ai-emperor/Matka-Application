"use client";

import {
  IconClock,
  IconScale,
  IconTicket,
  IconTrophy,
} from "@tabler/icons-react";
import type { BetStats } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Card, CardContent } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";

export interface AdminBidsHeaderProps {
  stats?: BetStats | null;
  isLoading?: boolean;
}

export function AdminBidsHeader({
  stats,
  isLoading = !stats,
}: AdminBidsHeaderProps) {
  const totalStake = stats ? formatRupees(stats.totalStake) : "₹0";
  const totalPayout = stats ? formatRupees(stats.totalWin) : "₹0";
  const margin = stats ? stats.totalStake - stats.totalWin : 0;
  const marginFormatted = formatRupees(Math.abs(margin));
  const isMarginPositive = margin >= 0;
  const pendingCount = stats?.pendingCount ?? 0;

  const statCards = [
    {
      title: "Total Exposure",
      value: totalStake,
      subtitle: `${stats?.totalCount ?? 0} total bets`,
      icon: IconTicket,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Total Payouts",
      value: totalPayout,
      subtitle: `${stats?.wonCount ?? 0} winning bets`,
      icon: IconTrophy,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Net Platform Margin",
      value: `${isMarginPositive ? "+" : "-"}${marginFormatted}`,
      subtitle: isMarginPositive
        ? "Profitable spread"
        : "Negative payout spread",
      icon: IconScale,
      color: isMarginPositive ? "text-emerald-600" : "text-destructive",
      bg: isMarginPositive ? "bg-emerald-500/10" : "bg-destructive/10",
    },
    {
      title: "Active Pending",
      value: String(pendingCount),
      subtitle: "Awaiting outcome",
      icon: IconClock,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {statCards.map((c) => {
        const Icon = c.icon;
        return (
          <Card
            key={c.title}
            className="border-border/70 shadow-2xs"
          >
            <CardContent className="space-y-2 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {c.title}
                </span>
                <div
                  className={`flex size-7 items-center justify-center rounded-lg ${c.bg} ${c.color}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>
              <div>
                {isLoading ? (
                  <div className="space-y-1.5">
                    <Skeleton className="h-6 w-24 rounded" />
                    <Skeleton className="h-3 w-20 rounded" />
                  </div>
                ) : (
                  <>
                    <p className={`text-lg font-bold tracking-tight ${c.color}`}>
                      {c.value}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {c.subtitle}
                    </p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
