"use client";

import * as React from "react";
import { IconCalendar, IconX } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";

export interface DateRange {
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
}

const IST_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatIstDate(date: Date): string {
  return IST_FORMATTER.format(date);
}

function addDaysToIstDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(utc.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function getTodayDateString(): string {
  return formatIstDate(new Date());
}

export function getTodayDateRange(): DateRange {
  const today = getTodayDateString();
  return { from: today, to: today };
}

export function getYesterdayDateRange(): DateRange {
  const yesterday = addDaysToIstDate(getTodayDateString(), -1);
  return { from: yesterday, to: yesterday };
}

function formatDisplayDate(dateStr: string): string {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const date = new Date(Date.UTC(parts[0]!, parts[1]! - 1, parts[2]!));
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function isSameRange(a: DateRange, b: DateRange): boolean {
  return (a.from ?? "") === (b.from ?? "") && (a.to ?? "") === (b.to ?? "");
}

export interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}

export function DateRangePicker({
  value,
  onChange,
  className,
}: DateRangePickerProps) {
  const popoverId = React.useId();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = React.useState(false);
  const [alignRight, setAlignRight] = React.useState(true);
  const [fromVal, setFromVal] = React.useState(value.from ?? "");
  const [toVal, setToVal] = React.useState(value.to ?? "");

  const todayStr = getTodayDateString();
  const yesterdayRange = getYesterdayDateRange();
  const last7Range: DateRange = {
    from: addDaysToIstDate(todayStr, -6),
    to: todayStr,
  };
  const last30Range: DateRange = {
    from: addDaysToIstDate(todayStr, -29),
    to: todayStr,
  };

  const togglePopover = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setFromVal(value.from ?? "");
        setToVal(value.to ?? "");
        const rect = triggerRef.current?.getBoundingClientRect();
        if (rect && typeof window !== "undefined") {
          const POPOVER_MIN_WIDTH = 320;
          const fitsLeftAligned =
            window.innerWidth - rect.left >= POPOVER_MIN_WIDTH;
          const fitsRightAligned = rect.right >= POPOVER_MIN_WIDTH;
          if (!fitsRightAligned && fitsLeftAligned) {
            setAlignRight(false);
          } else if (rect.left < window.innerWidth / 2 && fitsLeftAligned) {
            setAlignRight(false);
          } else {
            setAlignRight(true);
          }
        }
      }
      return next;
    });
  };

  React.useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const applyPreset = (range: DateRange) => {
    onChange(range);
    setFromVal(range.from ?? "");
    setToVal(range.to ?? "");
    setIsOpen(false);
  };

  const handleApplyCustom = () => {
    const cleanFrom = fromVal.trim() || undefined;
    const cleanTo = toVal.trim() || undefined;

    if (cleanFrom && cleanTo && cleanFrom > cleanTo) {
      onChange({ from: cleanTo, to: cleanFrom });
    } else {
      onChange({ from: cleanFrom, to: cleanTo });
    }
    setIsOpen(false);
  };

  const label = (() => {
    if (!value.from && !value.to) return "All Time";
    if (value.from === todayStr && value.to === todayStr) return "Today";
    if (value.from === yesterdayRange.from && value.to === yesterdayRange.to) {
      return "Yesterday";
    }
    if (value.from && value.to) {
      if (value.from === value.to) return formatDisplayDate(value.from);
      return `${formatDisplayDate(value.from)} – ${formatDisplayDate(value.to)}`;
    }
    if (value.from) return `From ${formatDisplayDate(value.from)}`;
    return `Until ${formatDisplayDate(value.to!)}`;
  })();

  const presets: Array<{ id: string; label: string; range: DateRange }> = [
    { id: "today", label: "Today", range: { from: todayStr, to: todayStr } },
    { id: "yesterday", label: "Yesterday", range: yesterdayRange },
    { id: "7d", label: "Last 7 Days", range: last7Range },
    { id: "30d", label: "Last 30 Days", range: last30Range },
    { id: "all", label: "All Time", range: {} },
  ];

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-block", className)}
    >
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        size="sm"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={togglePopover}
        className="h-8 gap-1.5 border-border/80 bg-background/80 px-2.5 text-xs font-medium hover:bg-muted/60"
      >
        <IconCalendar className="size-3.5 text-primary" />
        <span className="truncate">{label}</span>
      </Button>

      {isOpen ? (
        <div
          id={popoverId}
          role="dialog"
          aria-label="Filter by date range"
          className={cn(
            "absolute z-50 mt-1.5 w-[290px] max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-card p-3.5 shadow-xl sm:w-[310px]",
            "animate-in fade-in-0 zoom-in-95 duration-150",
            alignRight ? "right-0 origin-top-right" : "left-0 origin-top-left",
          )}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">
              Date Range
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close date picker"
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                Quick Select
              </p>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => {
                  const active = isSameRange(value, preset.range);
                  return (
                    <Button
                      key={preset.id}
                      type="button"
                      variant={active ? "default" : "outline"}
                      size="xs"
                      onClick={() => applyPreset(preset.range)}
                      className="h-7 px-2.5 text-[11px]"
                    >
                      {preset.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-2.5">
              <label className="block space-y-1">
                <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
                  From
                </span>
                <Input
                  type="date"
                  value={fromVal}
                  onChange={(e) => setFromVal(e.target.value)}
                  className="h-8 text-xs"
                />
              </label>

              <label className="block space-y-1">
                <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
                  To
                </span>
                <Input
                  type="date"
                  value={toVal}
                  onChange={(e) => setToVal(e.target.value)}
                  className="h-8 text-xs"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-1.5 border-t border-border/60 pt-2.5">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => applyPreset({})}
                className="h-7 px-2.5 text-xs"
              >
                Clear
              </Button>
              <Button
                type="button"
                size="xs"
                onClick={handleApplyCustom}
                className="h-7 px-3 text-xs"
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
