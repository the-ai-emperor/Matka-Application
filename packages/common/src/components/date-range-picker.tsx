"use client";

import * as React from "react";
import { IconCalendar, IconX } from "@tabler/icons-react";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";

export interface DateRange {
  from?: string;
  to?: string;
}

export function getTodayDateRange(): DateRange {
  const today = getTodayIstDateString();
  return { from: today, to: today };
}

function getOffsetIstDate(daysOffset: number): string {
  const now = new Date();
  const target = new Date(now.getTime() + daysOffset * 86_400_000);
  return getTodayIstDateString(target);
}

function formatShortDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
  }).format(parsed);
}

export function formatDateRangeLabel(range: DateRange): string {
  const today = getTodayIstDateString();
  const yesterday = getOffsetIstDate(-1);

  if (!range.from && !range.to) return "All Time";
  if (range.from === today && range.to === today) return "Today";
  if (range.from === yesterday && range.to === yesterday) return "Yesterday";
  if (range.from && range.to) {
    if (range.from === range.to) return formatShortDate(range.from);
    return `${formatShortDate(range.from)} - ${formatShortDate(range.to)}`;
  }
  if (range.from) return `From ${formatShortDate(range.from)}`;
  return `Until ${formatShortDate(range.to ?? "")}`;
}

export interface DateRangePickerProps {
  value: DateRange;
  onChange: (next: DateRange) => void;
  className?: string;
}

export function DateRangePicker({
  value,
  onChange,
  className,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [fromVal, setFromVal] = React.useState(value.from ?? "");
  const [toVal, setToVal] = React.useState(value.to ?? "");

  const openModal = () => {
    setFromVal(value.from ?? "");
    setToVal(value.to ?? "");
    setIsOpen(true);
  };

  const applyPreset = (range: DateRange) => {
    onChange(range);
    setIsOpen(false);
  };

  const handleApplyCustom = () => {
    onChange({
      from: fromVal || undefined,
      to: toVal || undefined,
    });
    setIsOpen(false);
  };

  const label = formatDateRangeLabel(value);
  const hasFilter = Boolean(value.from || value.to);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={openModal}
        className={cn(
          "h-8 shrink-0 gap-1.5 border border-border px-2.5 text-xs font-semibold",
          hasFilter && "border-primary/40 bg-primary/5 text-primary",
          className,
        )}
      >
        <IconCalendar className="size-3.5 shrink-0" />
        <span>{label}</span>
      </Button>

      <Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold">Date Range</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset(getTodayDateRange())}
                className="border border-border text-xs"
              >
                Today
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const y = getOffsetIstDate(-1);
                  applyPreset({ from: y, to: y });
                }}
                className="border border-border text-xs"
              >
                Yesterday
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset({
                    from: getOffsetIstDate(-6),
                    to: getTodayIstDateString(),
                  })
                }
                className="border border-border text-xs"
              >
                Last 7 Days
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset({
                    from: getOffsetIstDate(-29),
                    to: getTodayIstDateString(),
                  })
                }
                className="border border-border text-xs"
              >
                Last 30 Days
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset({})}
                className="col-span-2 border border-border text-xs"
              >
                All Time
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border/50 pt-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  From Date
                </label>
                <Input
                  type="date"
                  value={fromVal}
                  onChange={(e) => setFromVal(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  To Date
                </label>
                <Input
                  type="date"
                  value={toVal}
                  onChange={(e) => setToVal(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="grid grid-cols-2 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setFromVal("");
                setToVal("");
                applyPreset({});
              }}
              className="gap-1 border border-border text-xs"
            >
              <IconX className="size-3.5" />
              <span>Clear</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleApplyCustom}
              className="border border-primary text-xs font-semibold"
            >
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
