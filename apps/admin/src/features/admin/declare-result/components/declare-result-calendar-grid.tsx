"use client";

import * as React from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "@repo/ui/lib/utils";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export interface DeclareResultCalendarGridProps {
  viewYear: number;
  viewMonth: number;
  selectedDate: string;
  todayStr: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (day: number) => void;
}

export function DeclareResultCalendarGrid({
  viewYear,
  viewMonth,
  selectedDate,
  todayStr,
  onPrevMonth,
  onNextMonth,
  onSelectDay,
}: DeclareResultCalendarGridProps) {
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevMonth}
          className="flex size-6 cursor-pointer items-center justify-center rounded border border-border/60 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <IconChevronLeft className="size-3.5" />
        </button>
        <span className="text-xs font-bold text-foreground">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={onNextMonth}
          className="flex size-6 cursor-pointer items-center justify-center rounded border border-border/60 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <IconChevronRight className="size-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {DAY_LABELS.map((d) => (
          <span
            key={d}
            className="font-mono text-[10px] font-bold text-muted-foreground"
          >
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center font-mono">
        {Array.from({ length: firstDayIndex }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="size-7"
          />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const mStr = String(viewMonth + 1).padStart(2, "0");
          const dStr = String(day).padStart(2, "0");
          const currentIso = `${viewYear}-${mStr}-${dStr}`;
          const isSelected = selectedDate === currentIso;
          const isToday = todayStr === currentIso;

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay(day)}
              className={cn(
                "flex size-7 cursor-pointer items-center justify-center rounded text-xs font-bold transition-colors",
                isSelected
                  ? "border border-primary bg-primary text-primary-foreground shadow-xs"
                  : isToday
                    ? "border border-primary/50 text-primary hover:bg-primary/10"
                    : "text-foreground hover:bg-muted",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
