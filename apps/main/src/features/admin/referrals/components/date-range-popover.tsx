"use client";

import * as React from "react";
import { IconCheck } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";

export const DATE_PRESETS = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 Days", value: "7days" },
  { label: "Last 30 Days", value: "30days" },
  { label: "All Time", value: "all" },
] as const;

export type PresetKey = (typeof DATE_PRESETS)[number]["value"] | "custom";

export interface DateRangePopoverProps {
  preset: PresetKey;
  customFrom: string;
  customTo: string;
  hasActiveRange: boolean;
  align?: "left" | "right";
  isFullWidth?: boolean;
  onSelectPreset: (p: PresetKey) => void;
  onChangeCustomFrom: (val: string) => void;
  onChangeCustomTo: (val: string) => void;
  onApplyCustom: () => void;
  onReset: () => void;
}

export function DateRangePopover({
  preset,
  customFrom,
  customTo,
  hasActiveRange,
  align = "right",
  isFullWidth,
  onSelectPreset,
  onChangeCustomFrom,
  onChangeCustomTo,
  onApplyCustom,
  onReset,
}: DateRangePopoverProps) {
  return (
    <div
      role="dialog"
      aria-label="Date range selector"
      data-date-selector="true"
      className={cn(
        "animate-in fade-in-0 zoom-in-95 absolute z-50 mt-1.5 space-y-3 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-2xl",
        isFullWidth
          ? "right-0 left-0 w-full"
          : cn(
              "w-72 max-w-[calc(100vw-1.5rem)]",
              align === "right" ? "right-0" : "left-0",
              "max-sm:fixed max-sm:inset-x-3 max-sm:top-auto max-sm:mt-2 max-sm:w-auto max-sm:max-w-none",
            ),
      )}
    >
      <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
        <span>Filter Date Range</span>
        {hasActiveRange ? (
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer font-normal lowercase text-primary hover:underline"
          >
            reset
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {DATE_PRESETS.map((p) => {
          const isSelected = preset === p.value;
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => onSelectPreset(p.value)}
              className={cn(
                "flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-all",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                  : "border-border/60 bg-muted/40 text-foreground hover:bg-muted",
              )}
            >
              <span>{p.label}</span>
              {isSelected ? <IconCheck className="size-3 shrink-0" /> : null}
            </button>
          );
        })}
      </div>

      <div className="space-y-2 border-t border-border/50 pt-2">
        <span className="block text-[11px] font-semibold text-muted-foreground">
          Custom Specific Range
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[10px] font-medium text-muted-foreground">
              From Date
            </label>
            <Input
              type="date"
              value={customFrom}
              onChange={(e) => onChangeCustomFrom(e.target.value)}
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-medium text-muted-foreground">
              To Date
            </label>
            <Input
              type="date"
              value={customTo}
              onChange={(e) => onChangeCustomTo(e.target.value)}
              className="h-8 font-mono text-xs"
            />
          </div>
        </div>
        <div className="space-y-1 border-t border-border/40 pt-1.5">
          <label className="block text-[10px] font-medium text-muted-foreground">
            Or Pick Single Date Only
          </label>
          <Input
            type="date"
            value={customFrom === customTo ? customFrom : ""}
            onChange={(e) => {
              const val = e.target.value;
              if (val) {
                onChangeCustomFrom(val);
                onChangeCustomTo(val);
              }
            }}
            className="h-8 font-mono text-xs"
          />
        </div>

        <Button
          type="button"
          size="sm"
          onClick={onApplyCustom}
          className="h-8 w-full cursor-pointer text-xs font-bold shadow-xs"
        >
          Apply Date
        </Button>
      </div>
    </div>
  );
}

