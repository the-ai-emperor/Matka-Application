"use client";

import * as React from "react";
import type { PreviewResultFilter } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";

export type BetFilterTab = Exclude<PreviewResultFilter, never>;

export interface DeclareResultFilterGroupProps {
  activeTab: PreviewResultFilter;
  onTabChange: (tab: PreviewResultFilter) => void;
  counts: {
    all: number;
    win: number;
    lost: number;
    unknown: number;
  };
}

export function DeclareResultFilterGroup({
  activeTab,
  onTabChange,
  counts,
}: DeclareResultFilterGroupProps) {
  const options: { id: PreviewResultFilter; label: string; count: number }[] = [
    { id: "win", label: "Winners", count: counts.win },
    { id: "all", label: "All Bets", count: counts.all },
    { id: "lost", label: "Losers", count: counts.lost },
    { id: "unknown", label: "Pending", count: counts.unknown },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {options.map((opt) => {
        const isSelected = activeTab === opt.id;
        return (
          <Button
            key={opt.id}
            type="button"
            size="xs"
            variant={isSelected ? "default" : "outline"}
            onClick={() => onTabChange(opt.id)}
            className={`h-7 cursor-pointer border border-primary px-2.5 text-xs font-semibold transition-colors ${
              isSelected
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "border-primary/40 text-muted-foreground hover:border-primary hover:text-foreground"
            }`}
          >
            <span>{opt.label}</span>
            <span
              className={`ml-1 rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                isSelected
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {opt.count}
            </span>
          </Button>
        );
      })}
    </div>
  );
}

