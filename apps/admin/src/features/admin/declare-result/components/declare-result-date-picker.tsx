"use client";

import * as React from "react";
import { IconCalendar, IconChevronDown } from "@tabler/icons-react";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { cn } from "@repo/ui/lib/utils";
import { DeclareResultCalendarGrid } from "./declare-result-calendar-grid";

export interface DeclareResultDatePickerProps {
  date: string;
  onDateChange: (date: string) => void;
  className?: string;
}

export function DeclareResultDatePicker({
  date,
  onDateChange,
  className,
}: DeclareResultDatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const initialDate = React.useMemo(() => {
    const d = date ? new Date(`${date}T12:00:00`) : new Date();
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [date]);

  const [prevDate, setPrevDate] = React.useState(date);
  const [viewYear, setViewYear] = React.useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(initialDate.getMonth());

  if (date !== prevDate) {
    setPrevDate(date);
    const d = date ? new Date(`${date}T12:00:00`) : new Date();
    if (!Number.isNaN(d.getTime())) {
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    }
  }

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const todayStr = React.useMemo(() => getTodayIstDateString(), []);
  const yesterdayStr = React.useMemo(() => {
    const [y, m, d] = todayStr.split("-").map(Number);
    if (!y || !m || !d) return todayStr;
    const dt = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0));
    return dt.toISOString().slice(0, 10);
  }, [todayStr]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    const mStr = String(viewMonth + 1).padStart(2, "0");
    const dStr = String(day).padStart(2, "0");
    onDateChange(`${viewYear}-${mStr}-${dStr}`);
    setIsOpen(false);
  };

  const displayLabel = React.useMemo(() => {
    if (date === todayStr) return `Today (${todayStr})`;
    if (date === yesterdayStr) return `Yesterday (${yesterdayStr})`;
    return date || todayStr;
  }, [date, todayStr, yesterdayStr]);

  return (
    <div
      ref={containerRef}
      className={cn("relative text-left", className)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex h-8 w-auto cursor-pointer items-center justify-between gap-2.5 rounded-md border border-primary/50 bg-background/80 px-3 py-1 font-mono text-xs whitespace-nowrap text-foreground shadow-xs transition-colors select-none hover:bg-muted/50 focus-visible:border-primary focus-visible:outline-none",
          isOpen && "border-primary ring-1 ring-primary/40",
        )}
      >
        <div className="flex shrink-0 items-center gap-2">
          <IconCalendar className="size-3.5 shrink-0 text-primary" />
          <span className="font-semibold whitespace-nowrap">
            {displayLabel}
          </span>
        </div>
        <IconChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1.5 w-64 max-w-[calc(100vw-2rem)] space-y-2.5 rounded-xl border border-primary/40 bg-popover p-3 text-popover-foreground shadow-2xl">
          <div className="grid grid-cols-2 gap-1.5 border-b border-border/50 pb-2">
            <button
              type="button"
              onClick={() => {
                onDateChange(todayStr);
                setIsOpen(false);
              }}
              className={cn(
                "cursor-pointer rounded border px-2 py-1 text-xs font-semibold transition-colors",
                date === todayStr
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/60 text-foreground hover:bg-muted",
              )}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                onDateChange(yesterdayStr);
                setIsOpen(false);
              }}
              className={cn(
                "cursor-pointer rounded border px-2 py-1 text-xs font-semibold transition-colors",
                date === yesterdayStr
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/60 text-foreground hover:bg-muted",
              )}
            >
              Yesterday
            </button>
          </div>

          <DeclareResultCalendarGrid
            viewYear={viewYear}
            viewMonth={viewMonth}
            selectedDate={date}
            todayStr={todayStr}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onSelectDay={handleSelectDay}
          />
        </div>
      )}
    </div>
  );
}
