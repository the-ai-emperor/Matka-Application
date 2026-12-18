"use client";

import * as React from "react";
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconCurrencyRupee,
  IconPercentage,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import type { AdminPaymentStats } from "@repo/transactions/types";
import { formatRupees, formatRupeesNumber } from "@repo/transactions/utils";
import { cn } from "@repo/ui/lib/utils";

type StatColor = "sky" | "emerald" | "violet" | "rose";

const COLOR_MAP: Record<
  StatColor,
  {
    cardBg: string;
    border: string;
    iconBg: string;
    iconColor: string;
    valueColor: string;
  }
> = {
  sky: {
    cardBg: "bg-sky-500/[0.04] dark:bg-sky-500/[0.08]",
    border: "border-sky-500/25 hover:border-sky-500/40",
    iconBg: "bg-sky-500/15 border-sky-500/30",
    iconColor: "text-sky-600 dark:text-sky-400",
    valueColor: "text-sky-700 dark:text-sky-300",
  },
  emerald: {
    cardBg: "bg-emerald-500/[0.04] dark:bg-emerald-500/[0.08]",
    border: "border-emerald-500/25 hover:border-emerald-500/40",
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    valueColor: "text-emerald-700 dark:text-emerald-300",
  },
  violet: {
    cardBg: "bg-violet-500/[0.04] dark:bg-violet-500/[0.08]",
    border: "border-violet-500/25 hover:border-violet-500/40",
    iconBg: "bg-violet-500/15 border-violet-500/30",
    iconColor: "text-violet-600 dark:text-violet-400",
    valueColor: "text-violet-700 dark:text-violet-300",
  },
  rose: {
    cardBg: "bg-rose-500/[0.04] dark:bg-rose-500/[0.08]",
    border: "border-rose-500/25 hover:border-rose-500/40",
    iconBg: "bg-rose-500/15 border-rose-500/30",
    iconColor: "text-rose-600 dark:text-rose-400",
    valueColor: "text-rose-700 dark:text-rose-300",
  },
};

export interface PaymentsKpiGridProps {
  stats: AdminPaymentStats | null;
  isLoading: boolean;
}

interface KpiItem {
  title: string;
  subtitle?: string;
  value: string;
  icon: TablerIcon;
  color: StatColor;
}

export function PaymentsKpiGrid({ stats, isLoading }: PaymentsKpiGridProps) {
  const s = stats ?? {
    totalVolumeRupees: 0,
    capturedVolumeRupees: 0,
    totalCount: 0,
    capturedCount: 0,
    pendingCount: 0,
    failedCount: 0,
    expiredCount: 0,
    successRate: 0,
  };

  const cards: KpiItem[] = [
    {
      title: "Volume",
      subtitle: `Total: ${formatRupees(s.totalVolumeRupees)}`,
      value: formatRupees(s.capturedVolumeRupees),
      icon: IconCurrencyRupee,
      color: "sky",
    },
    {
      title: "Captured",
      subtitle: `Of ${formatRupeesNumber(s.totalCount)} orders`,
      value: formatRupeesNumber(s.capturedCount),
      icon: IconCircleCheck,
      color: "emerald",
    },
    {
      title: "Success Rate",
      subtitle: `Pending: ${formatRupeesNumber(s.pendingCount)}`,
      value: `${s.successRate}%`,
      icon: IconPercentage,
      color: "violet",
    },
    {
      title: "Failed / Expired",
      subtitle: `Failed: ${s.failedCount} | Expired: ${s.expiredCount}`,
      value: formatRupeesNumber(s.failedCount + s.expiredCount),
      icon: IconAlertTriangle,
      color: "rose",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const theme = COLOR_MAP[card.color];
        return (
          <div
            key={card.title}
            className={cn(
              "flex min-h-[76px] flex-col justify-between rounded-xl border p-2.5 shadow-xs transition-colors sm:p-3",
              theme.cardBg,
              theme.border,
            )}
          >
            <span className="truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:text-xs">
              {card.title}
            </span>

            <div className="mt-1.5 flex items-end justify-between gap-2">
              <div
                className={cn(
                  "shrink-0 rounded-lg border p-1 sm:p-1.5",
                  theme.iconBg,
                )}
              >
                <Icon className={cn("size-3.5 sm:size-4", theme.iconColor)} />
              </div>
              <div className="min-w-0 text-right">
                <div
                  className={cn(
                    "font-mono text-base font-bold tracking-tight sm:text-lg",
                    theme.valueColor,
                  )}
                >
                  {isLoading ? (
                    <span className="animate-pulse opacity-40">...</span>
                  ) : (
                    card.value
                  )}
                </div>
                {card.subtitle && (
                  <p className="truncate text-[10px] text-muted-foreground">
                    {card.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
