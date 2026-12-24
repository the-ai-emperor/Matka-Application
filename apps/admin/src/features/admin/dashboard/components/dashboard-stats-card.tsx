"use client";

import * as React from "react";
import type { Icon as TablerIcon } from "@tabler/icons-react";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";

export type StatsCardColor =
  | "emerald"
  | "sky"
  | "rose"
  | "amber"
  | "violet"
  | "indigo"
  | "primary"
  | "zinc";

export interface DashboardStatsCardProps {
  title: string;
  value: string | number;
  icon: TablerIcon;
  color?: StatsCardColor;
  isLoading?: boolean;
  className?: string;
}

const COLOR_MAP: Record<
  StatsCardColor,
  {
    cardBg: string;
    border: string;
    iconBg: string;
    iconColor: string;
    valueColor: string;
  }
> = {
  emerald: {
    cardBg: "bg-emerald-500/[0.04] dark:bg-emerald-500/[0.08]",
    border: "border-emerald-500/25 hover:border-emerald-500/40",
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    valueColor: "text-emerald-700 dark:text-emerald-300",
  },
  sky: {
    cardBg: "bg-sky-500/[0.04] dark:bg-sky-500/[0.08]",
    border: "border-sky-500/25 hover:border-sky-500/40",
    iconBg: "bg-sky-500/15 border-sky-500/30",
    iconColor: "text-sky-600 dark:text-sky-400",
    valueColor: "text-sky-700 dark:text-sky-300",
  },
  rose: {
    cardBg: "bg-rose-500/[0.04] dark:bg-rose-500/[0.08]",
    border: "border-rose-500/25 hover:border-rose-500/40",
    iconBg: "bg-rose-500/15 border-rose-500/30",
    iconColor: "text-rose-600 dark:text-rose-400",
    valueColor: "text-rose-700 dark:text-rose-300",
  },
  amber: {
    cardBg: "bg-amber-500/[0.04] dark:bg-amber-500/[0.08]",
    border: "border-amber-500/25 hover:border-amber-500/40",
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    valueColor: "text-amber-700 dark:text-amber-300",
  },
  violet: {
    cardBg: "bg-violet-500/[0.04] dark:bg-violet-500/[0.08]",
    border: "border-violet-500/25 hover:border-violet-500/40",
    iconBg: "bg-violet-500/15 border-violet-500/30",
    iconColor: "text-violet-600 dark:text-violet-400",
    valueColor: "text-violet-700 dark:text-violet-300",
  },
  indigo: {
    cardBg: "bg-indigo-500/[0.04] dark:bg-indigo-500/[0.08]",
    border: "border-indigo-500/25 hover:border-indigo-500/40",
    iconBg: "bg-indigo-500/15 border-indigo-500/30",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    valueColor: "text-indigo-700 dark:text-indigo-300",
  },
  primary: {
    cardBg: "bg-primary/[0.04] dark:bg-primary/[0.08]",
    border: "border-primary/25 hover:border-primary/40",
    iconBg: "bg-primary/15 border-primary/30",
    iconColor: "text-primary",
    valueColor: "text-foreground",
  },
  zinc: {
    cardBg: "bg-muted/40",
    border: "border-border/70 hover:border-border",
    iconBg: "bg-muted border-border/80",
    iconColor: "text-muted-foreground",
    valueColor: "text-foreground",
  },
};

export function DashboardStatsCard({
  title,
  value,
  icon: Icon,
  color = "primary",
  isLoading = false,
  className,
}: DashboardStatsCardProps) {
  const styles = COLOR_MAP[color] || COLOR_MAP.primary;

  return (
    <div
      className={cn(
        "flex min-h-[72px] flex-col justify-between rounded-xl border p-2.5 shadow-2xs transition-colors sm:p-3",
        styles.cardBg,
        styles.border,
        className,
      )}
    >
      <span className="truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:text-xs">
        {title}
      </span>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <div
          className={cn(
            "shrink-0 rounded-lg border p-1 sm:p-1.5",
            styles.iconBg,
          )}
        >
          <Icon className={cn("size-3.5 sm:size-4", styles.iconColor)} />
        </div>
        <div
          className={cn(
            "truncate text-right font-mono text-base font-bold tracking-tight sm:text-lg",
            styles.valueColor,
          )}
        >
          {isLoading ? (
            <Skeleton className="ml-auto h-5 w-16 rounded" />
          ) : (
            value
          )}
        </div>
      </div>
    </div>
  );
}
