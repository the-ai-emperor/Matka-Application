"use client";

import {
  IconUserCheck,
  IconUserPlus,
  IconUserX,
  IconUsers,
} from "@tabler/icons-react";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";

export interface UsersKpiCardsProps {
  total: number;
  inactiveCount: number;
  todaySignups: number;
  activeCount: number;
  isLoading?: boolean;
}

const numberFormatter = new Intl.NumberFormat("en-IN");

export function UsersKpiCards({
  total,
  inactiveCount,
  todaySignups,
  activeCount,
  isLoading = false,
}: UsersKpiCardsProps) {
  const cards = [
    {
      title: "Total Users",
      value: numberFormatter.format(total),
      icon: IconUsers,
      cardBg: "bg-sky-500/[0.04] dark:bg-sky-500/[0.08]",
      border: "border-sky-500/25 hover:border-sky-500/40",
      iconBg: "bg-sky-500/15 border-sky-500/30",
      iconColor: "text-sky-600 dark:text-sky-400",
      valueColor: "text-sky-700 dark:text-sky-300",
    },
    {
      title: "Inactive Users",
      value: numberFormatter.format(inactiveCount),
      icon: IconUserX,
      cardBg: "bg-rose-500/[0.04] dark:bg-rose-500/[0.08]",
      border: "border-rose-500/25 hover:border-rose-500/40",
      iconBg: "bg-rose-500/15 border-rose-500/30",
      iconColor: "text-rose-600 dark:text-rose-400",
      valueColor: "text-rose-700 dark:text-rose-300",
    },
    {
      title: "Today Signups",
      value: numberFormatter.format(todaySignups),
      icon: IconUserPlus,
      cardBg: "bg-emerald-500/[0.04] dark:bg-emerald-500/[0.08]",
      border: "border-emerald-500/25 hover:border-emerald-500/40",
      iconBg: "bg-emerald-500/15 border-emerald-500/30",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      valueColor: "text-emerald-700 dark:text-emerald-300",
    },
    {
      title: "Active Players",
      value: numberFormatter.format(activeCount),
      icon: IconUserCheck,
      cardBg: "bg-amber-500/[0.04] dark:bg-amber-500/[0.08]",
      border: "border-amber-500/25 hover:border-amber-500/40",
      iconBg: "bg-amber-500/15 border-amber-500/30",
      iconColor: "text-amber-600 dark:text-amber-400",
      valueColor: "text-amber-700 dark:text-amber-300",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className={cn(
              "flex min-h-[72px] flex-col justify-between rounded-xl border p-2.5 shadow-xs transition-colors sm:p-3",
              card.cardBg,
              card.border,
            )}
          >
            <span className="truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:text-xs">
              {card.title}
            </span>

            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div
                className={cn(
                  "shrink-0 rounded-lg border p-1 sm:p-1.5",
                  card.iconBg,
                )}
              >
                <Icon className={cn("size-3.5 sm:size-4", card.iconColor)} />
              </div>
              <div
                className={cn(
                  "text-right font-mono text-base font-bold tracking-tight sm:text-lg",
                  card.valueColor,
                )}
              >
                {isLoading ? (
                  <Skeleton className="ml-auto h-5 w-16 rounded" />
                ) : (
                  card.value
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

