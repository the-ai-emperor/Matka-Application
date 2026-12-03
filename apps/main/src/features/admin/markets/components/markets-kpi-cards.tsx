"use client";

import * as React from "react";
import {
  IconBeach,
  IconClockHour4,
  IconFlame,
  IconListNumbers,
  IconLock,
  IconPower,
} from "@tabler/icons-react";
import type {
  Market,
  MarketHoliday,
  MarketResultSummary,
} from "@repo/markets/types";
import { computeMarketStatus } from "@repo/markets/utils";

export interface MarketsKpiCardsProps {
  markets: Market[];
  holidays: MarketHoliday[];
  resultsMap?: Record<string, MarketResultSummary>;
  isLoading?: boolean;
}

export function MarketsKpiCards({
  markets,
  holidays,
  resultsMap,
  isLoading = false,
}: MarketsKpiCardsProps) {
  const counts = React.useMemo(() => {
    let running = 0;
    let opened = 0;
    let closed = 0;
    let holiday = 0;
    let inactive = 0;

    for (const m of markets) {
      const s = computeMarketStatus(m, holidays, resultsMap?.[m.id]);
      if (s.status === "inactive" || !m.isActive) {
        inactive += 1;
      } else if (s.isTodayHoliday || s.status === "holiday") {
        holiday += 1;
      } else if (s.status === "running") {
        running += 1;
      } else if (s.status === "opened" || s.status === "open") {
        opened += 1;
      } else if (s.status === "closed") {
        closed += 1;
      }
    }

    return {
      total: markets.length,
      running,
      opened,
      closed,
      holiday,
      inactive,
    };
  }, [markets, holidays, resultsMap]);

  const cards = [
    {
      title: "Total",
      value: counts.total,
      icon: <IconListNumbers className="size-4 text-primary" />,
      boxClass: "bg-primary/10 border-primary/25",
    },
    {
      title: "Running",
      value: counts.running,
      icon: (
        <IconFlame className="size-4 text-emerald-500 dark:text-emerald-400" />
      ),
      boxClass: "bg-emerald-500/10 border-emerald-500/25",
    },
    {
      title: "Opened",
      value: counts.opened,
      icon: (
        <IconClockHour4 className="size-4 text-amber-500 dark:text-amber-400" />
      ),
      boxClass: "bg-amber-500/10 border-amber-500/25",
    },
    {
      title: "Closed",
      value: counts.closed,
      icon: <IconLock className="size-4 text-rose-500 dark:text-rose-400" />,
      boxClass: "bg-rose-500/10 border-rose-500/25",
    },
    {
      title: "Holiday",
      value: counts.holiday,
      icon: (
        <IconBeach className="size-4 text-purple-600 dark:text-purple-400" />
      ),
      boxClass: "bg-purple-500/10 border-purple-500/25",
    },
    {
      title: "Inactive",
      value: counts.inactive,
      icon: <IconPower className="size-4 text-slate-500 dark:text-slate-400" />,
      boxClass: "bg-slate-500/10 border-slate-500/25",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((c) => (
        <div
          key={c.title}
          className="flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3 shadow-2xs transition-colors hover:border-border"
        >
          <span className="block truncate text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
            {c.title}
          </span>
          <div className="mt-2 flex items-center justify-between pt-0.5">
            <div
              className={`flex size-7 shrink-0 items-center justify-center rounded-lg border ${c.boxClass}`}
            >
              {c.icon}
            </div>
            <div className="pl-2 text-right font-mono text-base font-bold text-foreground">
              {isLoading ? "--" : c.value}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
