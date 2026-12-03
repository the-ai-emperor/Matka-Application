"use client";

import * as React from "react";
import { IconCheck, IconCircleDot, IconCircleHalf } from "@tabler/icons-react";
import type { Market } from "@repo/markets/types";
import { formatTimeTo12Hour } from "@repo/markets/utils";
import { cn } from "@repo/ui/lib/utils";

export interface AvailableMarketOption {
  market: Market;
  isHalfDeclared: boolean;
  isFullDeclared: boolean;
  savedOpenPanna?: string | null;
  savedClosePanna?: string | null;
  resultId?: string;
  isHoliday?: boolean;
  holidayReason?: string;
}

export interface DeclareResultMarketOptionsListProps {
  filteredMarkets: AvailableMarketOption[];
  selectedMarketId: string;
  onSelect: (opt: AvailableMarketOption) => void;
}

export function DeclareResultMarketOptionsList({
  filteredMarkets,
  selectedMarketId,
  onSelect,
}: DeclareResultMarketOptionsListProps) {
  if (filteredMarkets.length === 0) {
    return (
      <div
        role="listbox"
        className="absolute right-0 left-0 z-50 mt-1.5 rounded-xl border border-primary/40 bg-popover p-3 text-center text-xs text-muted-foreground shadow-xl"
      >
        No matching markets found.
      </div>
    );
  }

  return (
    <div
      role="listbox"
      className="absolute right-0 left-0 z-50 mt-1.5 max-h-72 space-y-0.5 overflow-y-auto rounded-xl border border-primary/40 bg-popover p-1.5 text-popover-foreground shadow-xl"
    >
      {filteredMarkets.map((opt) => {
        const isSelected = opt.market.id === selectedMarketId;
        const isHoliday = Boolean(opt.isHoliday);

        return (
          <div
            key={opt.market.id}
            role="option"
            aria-selected={isSelected}
            onClick={() => onSelect(opt)}
            className={cn(
              "flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-transparent px-2.5 py-2 text-xs transition-colors",
              isSelected
                ? isHoliday
                  ? "border-rose-500/40 bg-rose-500/15 font-semibold text-foreground"
                  : "border-primary/30 bg-primary/10 font-semibold text-foreground"
                : isHoliday
                  ? "text-foreground hover:bg-rose-500/10"
                  : "text-foreground hover:bg-muted/60",
            )}
          >
            <div className="flex min-w-0 flex-col space-y-0.5 text-left">
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className={cn(
                    "truncate text-xs font-bold sm:text-sm",
                    isHoliday
                      ? "font-extrabold text-rose-600 dark:text-rose-400"
                      : "text-foreground",
                  )}
                >
                  {opt.market.name}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "font-mono text-[11px] leading-tight whitespace-nowrap",
                    isHoliday
                      ? "font-medium text-rose-500 dark:text-rose-400"
                      : "text-muted-foreground",
                  )}
                >
                  {formatTimeTo12Hour(opt.market.openingTime)} -{" "}
                  {formatTimeTo12Hour(opt.market.closingTime)}
                </span>
                {isHoliday && (
                  <span className="rounded border border-rose-500/25 bg-rose-500/10 px-1 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                    Holiday
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                  opt.isFullDeclared
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                    : opt.isHalfDeclared
                      ? "border-amber-500/30 bg-amber-500/15 text-amber-500"
                      : "border-sky-500/30 bg-sky-500/15 text-sky-400",
                )}
              >
                {opt.isFullDeclared ? (
                  <>
                    <IconCheck className="size-3 shrink-0" />
                    <span>Declared</span>
                  </>
                ) : opt.isHalfDeclared ? (
                  <>
                    <IconCircleHalf className="size-3 shrink-0" />
                    <span>Half Declared</span>
                  </>
                ) : (
                  <>
                    <IconCircleDot className="size-3 shrink-0" />
                    <span>Not Declared</span>
                  </>
                )}
              </span>
              {isSelected && (
                <IconCheck
                  className={cn(
                    "size-3.5 shrink-0",
                    isHoliday ? "text-rose-500" : "text-primary",
                  )}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

