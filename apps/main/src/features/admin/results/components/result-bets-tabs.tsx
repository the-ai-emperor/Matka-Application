"use client";

import * as React from "react";
import { IconSearch } from "@tabler/icons-react";
import type { PreviewResultFilter } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";

export interface ResultBetsTabsProps {
  activeTab: PreviewResultFilter;
  onTabChange: (tab: PreviewResultFilter) => void;
  search: string;
  onSearchChange: (val: string) => void;
  counts: { all: number; win: number; lost: number; unknown: number };
}

export function ResultBetsTabs({
  activeTab,
  onTabChange,
  search,
  onSearchChange,
  counts,
}: ResultBetsTabsProps) {
  const tabs: {
    id: PreviewResultFilter;
    label: string;
    count: number;
    colorClass: string;
  }[] = [
    {
      id: "all",
      label: "All Bets",
      count: counts.all,
      colorClass: "text-foreground",
    },
    {
      id: "win",
      label: "Win",
      count: counts.win,
      colorClass: "text-emerald-500",
    },
    {
      id: "lost",
      label: "Lost",
      count: counts.lost,
      colorClass: "text-rose-500",
    },
    {
      id: "unknown",
      label: "Unknown / Pending",
      count: counts.unknown,
      colorClass: "text-amber-500",
    },
  ];

  return (
    <div className="flex flex-col justify-between gap-2.5 pt-2 sm:flex-row sm:items-center">
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <Button
              key={t.id}
              type="button"
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => onTabChange(t.id)}
              className="h-8 shrink-0 cursor-pointer gap-1.5 px-3 text-xs font-semibold shadow-xs"
            >
              <span>{t.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold",
                  isActive
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : `bg-muted ${t.colorClass}`,
                )}
              >
                {t.count}
              </span>
            </Button>
          );
        })}
      </div>

      <div className="relative w-full shrink-0 sm:w-72 md:w-80">
        <IconSearch className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-8.5 bg-card pl-8.5 text-xs"
        />
      </div>
    </div>
  );
}

