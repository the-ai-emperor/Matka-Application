"use client";

import type { GameType, WinningStatus } from "@repo/markets/types";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { cn } from "@repo/ui/lib/utils";
import {
  DateRangePicker,
  type DateRange,
} from "@/features/transactions/components/date-range-picker";

const STATUS_TABS: { id: WinningStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "win", label: "Win" },
  { id: "lost", label: "Lost" },
  { id: "refunded", label: "Refunded" },
];

const GAME_TYPE_OPTIONS: { value: GameType | "all"; label: string }[] = [
  { value: "all", label: "All Games" },
  { value: "single_ank", label: "Single Ank" },
  { value: "jodi", label: "Jodi" },
  { value: "single_panna", label: "Single Panna" },
  { value: "double_panna", label: "Double Panna" },
  { value: "triple_panna", label: "Triple Panna" },
  { value: "half_sangam", label: "Half Sangam" },
  { value: "full_sangam", label: "Full Sangam" },
];

export interface UserBidsFilterBarProps {
  gameType: GameType | "all";
  onGameTypeChange: (game: GameType | "all") => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  status: WinningStatus | "all";
  onStatusChange: (status: WinningStatus | "all") => void;
}

export function UserBidsFilterBar({
  gameType,
  onGameTypeChange,
  dateRange,
  onDateRangeChange,
  status,
  onStatusChange,
}: UserBidsFilterBarProps) {
  const selectedGameLabel =
    GAME_TYPE_OPTIONS.find((opt) => opt.value === gameType)?.label ??
    "All Games";

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={gameType}
          onValueChange={(val) => onGameTypeChange(val as GameType | "all")}
        >
          <SelectTrigger className="h-8.5 w-full text-xs sm:h-9">
            <SelectValue>{selectedGameLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {GAME_TYPE_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <DateRangePicker
          value={dateRange}
          onChange={onDateRangeChange}
          className="h-8.5 w-full sm:h-9"
        />
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
        {STATUS_TABS.map((tab) => {
          const isActive = status === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onStatusChange(tab.id)}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-1 text-[11px] font-bold whitespace-nowrap transition-all select-none",
                isActive
                  ? "border-foreground bg-foreground text-background shadow-2xs"
                  : "border-border/70 bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

