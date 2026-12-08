"use client";

import * as React from "react";
import { IconCalendar, IconChevronDown } from "@tabler/icons-react";
import {
  type DateRange,
  formatISTYMD,
  getISTTodayYMD,
  getISTYesterdayYMD,
  getLast7DaysDateRange,
  getLast30DaysDateRange,
  getTodayDateRange,
  getYesterdayDateRange,
} from "@repo/referrals/utils";
import { cn } from "@repo/ui/lib/utils";
import { DateRangePopover, type PresetKey } from "./date-range-popover";

export type { DateRange };
export {
  formatISTYMD,
  getLast7DaysDateRange,
  getLast30DaysDateRange,
  getTodayDateRange,
  getYesterdayDateRange,
};

export interface DateRangePickerProps {
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  className?: string;
  align?: "left" | "right";
  hasHoliday?: boolean;
  holidayReason?: string;
}

export function DateRangePicker({
  dateRange,
  onDateRangeChange,
  className,
  align = "right",
  hasHoliday,
  holidayReason,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [customFrom, setCustomFrom] = React.useState(dateRange.from || "");
  const [customTo, setCustomTo] = React.useState(dateRange.to || "");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const todayStr = React.useMemo(() => getISTTodayYMD(), []);
  const yesterdayStr = React.useMemo(() => getISTYesterdayYMD(), []);

  const [preset, setPreset] = React.useState<PresetKey>(() => {
    if (dateRange.from === todayStr && dateRange.to === todayStr)
      return "today";
    if (dateRange.from === yesterdayStr && dateRange.to === yesterdayStr)
      return "yesterday";
    return dateRange.from || dateRange.to ? "custom" : "all";
  });

  React.useEffect(() => {
    setCustomFrom(dateRange.from || "");
    setCustomTo(dateRange.to || "");
    if (!dateRange.from && !dateRange.to) setPreset("all");
    else if (dateRange.from === todayStr && dateRange.to === todayStr)
      setPreset("today");
    else if (dateRange.from === yesterdayStr && dateRange.to === yesterdayStr)
      setPreset("yesterday");
    else setPreset("custom");
  }, [dateRange.from, dateRange.to, todayStr, yesterdayStr]);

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

  const handleSelectPreset = (p: PresetKey) => {
    setPreset(p);
    const presets: Record<string, () => DateRange> = {
      today: getTodayDateRange,
      yesterday: getYesterdayDateRange,
      "7days": getLast7DaysDateRange,
      "30days": getLast30DaysDateRange,
    };
    onDateRangeChange(presets[p] ? presets[p]() : {});
    setIsOpen(false);
  };

  const handleApplyCustom = () => {
    let f = customFrom.trim() || undefined;
    let t = customTo.trim() || undefined;
    if (f && t && f > t) [f, t] = [t, f];
    onDateRangeChange(!f && !t ? {} : { from: f, to: t });
    setPreset(!f && !t ? "all" : "custom");
    setIsOpen(false);
  };

  const activeLabel = React.useMemo(() => {
    if (dateRange.from === todayStr && dateRange.to === todayStr)
      return `Today (${todayStr})`;
    if (dateRange.from === yesterdayStr && dateRange.to === yesterdayStr)
      return `Yesterday (${yesterdayStr})`;
    if (dateRange.from && dateRange.to)
      return dateRange.from === dateRange.to
        ? dateRange.from
        : `${dateRange.from} → ${dateRange.to}`;
    if (dateRange.from) return `From ${dateRange.from}`;
    if (dateRange.to) return `Until ${dateRange.to}`;
    return "All Dates";
  }, [dateRange, todayStr, yesterdayStr]);

  const hasActiveRange = Boolean(dateRange.from || dateRange.to);
  const isFullWidth = Boolean(className?.includes("w-full"));

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-block text-left", className)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-semibold shadow-xs transition-all select-none",
          isFullWidth ? "w-full justify-between" : "",
          hasActiveRange
            ? "border-primary/50 bg-primary/10 text-primary hover:bg-primary/15"
            : "border-border/70 bg-card text-foreground hover:bg-muted",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <div className="relative flex shrink-0 items-center justify-center">
            <IconCalendar
              className={cn(
                "size-3.5",
                hasHoliday ? "text-rose-500" : "text-primary",
              )}
            />
            {hasHoliday ? (
              <span className="absolute -top-1 -right-1 flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-rose-500 ring-1 ring-background" />
              </span>
            ) : null}
          </div>
          <span className="truncate font-mono text-xs">{activeLabel}</span>
          {hasHoliday ? (
            <span
              className="shrink-0 rounded border border-rose-500/30 bg-rose-500/15 px-1.5 py-0.2 text-[10px] font-semibold text-rose-500"
              title={holidayReason || "Market Holiday"}
            >
              Holiday
            </span>
          ) : null}
        </div>
        <IconChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen ? (
        <DateRangePopover
          preset={preset}
          customFrom={customFrom}
          customTo={customTo}
          hasActiveRange={hasActiveRange}
          align={align}
          isFullWidth={isFullWidth}
          onSelectPreset={handleSelectPreset}
          onChangeCustomFrom={(v) => {
            setCustomFrom(v);
            setPreset("custom");
          }}
          onChangeCustomTo={(v) => {
            setCustomTo(v);
            setPreset("custom");
          }}
          onApplyCustom={handleApplyCustom}
          onReset={() => {
            onDateRangeChange({});
            setPreset("all");
            setCustomFrom("");
            setCustomTo("");
            setIsOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
