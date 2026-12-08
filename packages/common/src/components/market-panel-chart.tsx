"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconAlertCircle,
  IconArrowLeft,
  IconCalendarEvent,
  IconLoader2,
} from "@tabler/icons-react";
import type { MarketResult } from "@repo/markets/types";
import { buttonVariants } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import {
  CHART_DAY_NAMES,
  extractAvailableYears,
  groupResultsIntoWeeks,
} from "../lib/chart-data-utils";
import { PanelChartCell } from "./panel-chart-cell";

export interface MarketPanelChartProps {
  marketName: string;
  results: readonly MarketResult[];
  backHref?: string;
  onBack?: () => void;
  isLoading?: boolean;
  error?: string | null;
}

export function MarketPanelChart({
  marketName,
  results,
  backHref = "/charts",
  onBack,
  isLoading = false,
  error = null,
}: MarketPanelChartProps) {
  const [selectedYear, setSelectedYear] = React.useState<string>("All");
  const [visibleCount, setVisibleCount] = React.useState<number>(30);

  const availableYears = React.useMemo(
    () => extractAvailableYears(results),
    [results],
  );

  const filteredResults = React.useMemo(() => {
    if (selectedYear === "All") return results;
    return results.filter((r) => r.resultDate.startsWith(selectedYear));
  }, [results, selectedYear]);

  const weeks = React.useMemo(
    () => groupResultsIntoWeeks(filteredResults),
    [filteredResults],
  );
  const visibleWeeks = React.useMemo(
    () => weeks.slice(0, visibleCount),
    [weeks, visibleCount],
  );

  return (
    <div className="space-y-3 pb-6">
      <div className="flex items-center gap-2.5">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "cursor-pointer border border-border",
            )}
          >
            <IconArrowLeft className="size-4" />
            <span>Back</span>
          </button>
        ) : (
          <Link
            href={backHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "border border-border",
            )}
          >
            <IconArrowLeft className="size-4" />
            <span>Back</span>
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-bold text-foreground sm:text-base">
              {marketName}
            </h2>
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 select-none">
        {availableYears.map((yr) => (
          <button
            key={yr}
            type="button"
            onClick={() => {
              setSelectedYear(yr);
              setVisibleCount(30);
            }}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap transition-all ${
              selectedYear === yr
                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                : "border-border/70 bg-card text-muted-foreground hover:bg-muted/40"
            }`}
          >
            {yr}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-card p-8 text-xs text-muted-foreground">
          <IconLoader2 className="size-4 animate-spin text-primary" />
          <span>Loading chart records...</span>
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-xs text-destructive">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : weeks.length === 0 ? (
        <div className="space-y-2 rounded-xl border border-border/60 bg-card p-8 text-center">
          <IconCalendarEvent className="mx-auto size-8 text-muted-foreground/50" />
          <p className="text-xs font-medium text-muted-foreground">
            No results recorded for this period.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="relative max-h-[72vh] overflow-auto rounded-xl border border-border/70 bg-card shadow-2xs">
            <div className="min-w-[340px]">
              <div className="sticky top-0 z-20 grid grid-cols-8 border-b border-border/60 bg-card/95 p-1.5 text-center text-[10px] font-bold text-muted-foreground uppercase shadow-xs backdrop-blur-md">
                <div className="col-span-1 flex items-center justify-center text-[9px] font-semibold">
                  Date
                </div>
                {CHART_DAY_NAMES.map((day) => (
                  <div
                    key={day}
                    className="col-span-1 text-[9.5px]"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="divide-y divide-border/40">
                {visibleWeeks.map((row) => {
                  const [fromLabel = "", toLabel = ""] =
                    row.label.split(" to ");
                  return (
                    <div
                      key={row.weekKey}
                      className="grid grid-cols-8 items-center p-1 transition-colors hover:bg-muted/20"
                    >
                      <div className="col-span-1 flex flex-col items-center justify-center px-0.5 text-center font-mono text-[8px] leading-tight font-medium text-muted-foreground/90 select-none sm:text-[8.5px]">
                        <span>{fromLabel}</span>
                        <span className="text-[7px] text-muted-foreground/60">
                          to
                        </span>
                        <span>{toLabel}</span>
                      </div>

                      {row.days.map((dayResult, idx) => (
                        <div
                          key={idx}
                          className="col-span-1 p-0.5"
                        >
                          <PanelChartCell result={dayResult} />
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {visibleCount < weeks.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 30)}
              className="w-full cursor-pointer rounded-lg border border-border/70 bg-card py-2 text-xs font-semibold text-muted-foreground transition-all select-none hover:bg-muted/40 hover:text-foreground"
            >
              Show Earlier Records ({weeks.length - visibleCount} more)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
