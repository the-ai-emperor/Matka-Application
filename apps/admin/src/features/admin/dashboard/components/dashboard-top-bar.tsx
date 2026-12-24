"use client";

import * as React from "react";
import { IconRefresh } from "@tabler/icons-react";
import {
  DateRangePicker,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

const numberFormatter = new Intl.NumberFormat("en-IN");

export interface DashboardTopBarProps {
  activeVerifiedUsers?: number;
  todaySignups?: number;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function DashboardTopBar({
  activeVerifiedUsers,
  todaySignups,
  dateRange,
  onDateRangeChange,
  onRefresh,
  isRefreshing = false,
}: DashboardTopBarProps) {
  const hasUserCounts =
    activeVerifiedUsers !== undefined && todaySignups !== undefined;

  return (
    <div className="flex flex-col justify-between gap-3 pb-1 sm:flex-row sm:items-center">
      <div className="inline-flex h-8 w-fit items-center rounded-md border border-border/70 bg-background px-3 text-xs shadow-2xs">
        <span className="text-muted-foreground">Active Users:</span>
        {hasUserCounts ? (
          <>
            <span className="ml-1.5 font-mono font-semibold text-foreground tabular-nums">
              {numberFormatter.format(activeVerifiedUsers)}
            </span>
            {todaySignups > 0 ? (
              <span className="ml-1.5 font-mono text-emerald-600 tabular-nums dark:text-emerald-400">
                ({numberFormatter.format(todaySignups)} today)
              </span>
            ) : null}
          </>
        ) : (
          <span className="ml-1.5 font-mono text-muted-foreground">—</span>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 self-stretch sm:self-auto">
        <DateRangePicker
          value={dateRange}
          onChange={onDateRangeChange}
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="size-8 shrink-0 cursor-pointer border border-border/70 p-0 shadow-2xs"
          title="Refresh dashboard data"
          aria-label="Refresh dashboard data"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              isRefreshing && "animate-spin text-primary",
            )}
          />
        </Button>
      </div>
    </div>
  );
}
