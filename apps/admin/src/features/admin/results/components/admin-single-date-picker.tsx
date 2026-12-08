"use client";

import * as React from "react";
import { IconCalendar, IconChevronDown, IconCheck } from "@tabler/icons-react";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";

export interface AdminSingleDatePickerProps {
  date: string;
  onDateChange: (date: string) => void;
  hasHoliday?: boolean;
  holidayReason?: string;
}

export function AdminSingleDatePicker({
  date,
  onDateChange,
  hasHoliday,
  holidayReason,
}: AdminSingleDatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const todayStr = React.useMemo(() => getTodayIstDateString(), []);

  const yesterdayStr = React.useMemo(() => {
    const [y, m, d] = todayStr.split("-").map(Number);
    if (!y || !m || !d) return todayStr;
    const dt = new Date(Date.UTC(y, m - 1, d - 1, 12, 0, 0));
    return dt.toISOString().slice(0, 10);
  }, [todayStr]);

  React.useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOpen]);

  const activeLabel = React.useMemo(() => {
    if (date === todayStr) return `Today (${todayStr})`;
    if (date === yesterdayStr) return `Yesterday (${yesterdayStr})`;
    return date || todayStr;
  }, [date, todayStr, yesterdayStr]);

  return (
    <div
      ref={containerRef}
      className="relative inline-block text-left"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex h-8 items-center gap-2 rounded-lg border px-3 text-xs font-semibold shadow-2xs transition-all select-none cursor-pointer",
          hasHoliday
            ? "border-rose-500/50 bg-rose-500/10 text-rose-500 hover:bg-rose-500/15"
            : "border-primary/50 bg-primary/10 text-primary hover:bg-primary/15",
        )}
        title={holidayReason}
      >
        <div className="relative flex shrink-0 items-center justify-center">
          <IconCalendar
            className={cn(
              "size-3.5",
              hasHoliday ? "text-rose-500" : "text-primary",
            )}
          />
          {hasHoliday && (
            <span className="absolute -top-1 -right-1 flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-rose-500 ring-1 ring-background" />
            </span>
          )}
        </div>
        <span className="font-mono">{activeLabel}</span>
        {hasHoliday && (
          <span className="rounded border border-rose-500/30 bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-500">
            Holiday
          </span>
        )}
        <IconChevronDown
          className={cn(
            "size-3.5 transition-transform",
            hasHoliday ? "text-rose-500" : "text-primary",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-1.5 w-64 space-y-2.5 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl">
          <span className="block text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            Select Result Date
          </span>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onDateChange(todayStr);
                setIsOpen(false);
              }}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-all",
                date === todayStr
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/60 bg-muted/40 text-foreground hover:bg-muted",
              )}
            >
              <span>Today</span>
              {date === todayStr && <IconCheck className="size-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                onDateChange(yesterdayStr);
                setIsOpen(false);
              }}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-all",
                date === yesterdayStr
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/60 bg-muted/40 text-foreground hover:bg-muted",
              )}
            >
              <span>Yesterday</span>
              {date === yesterdayStr && <IconCheck className="size-3.5" />}
            </button>
          </div>

          <div className="space-y-1 border-t border-border/50 pt-2">
            <label className="block text-[10px] font-semibold text-muted-foreground uppercase">
              Custom Date
            </label>
            <Input
              type="date"
              value={date}
              max={todayStr}
              onChange={(e) => {
                if (e.target.value) {
                  onDateChange(e.target.value);
                  setIsOpen(false);
                }
              }}
              className="h-8 font-mono text-xs"
            />
          </div>

          {hasHoliday && holidayReason && (
            <div className="rounded-md border border-rose-500/20 bg-rose-500/10 p-2 text-[11px] text-rose-500">
              <strong>Holiday:</strong> {holidayReason}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
