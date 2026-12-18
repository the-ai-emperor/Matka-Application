"use client";

import * as React from "react";
import { IconRefresh } from "@tabler/icons-react";
import {
  DateRangePicker,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

export interface DashboardTopBarProps {
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function DashboardTopBar({
  dateRange,
  onDateRangeChange,
  onRefresh,
  isRefreshing = false,
}: DashboardTopBarProps) {
  return (
    <div className="flex flex-col justify-end gap-3 pb-1 sm:flex-row sm:items-center">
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
