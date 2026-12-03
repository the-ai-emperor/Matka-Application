"use client";

import * as React from "react";
import {
  IconAdjustmentsHorizontal,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import type { TransactionStatus } from "@repo/transactions/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { cn } from "@repo/ui/lib/utils";
import type { DateRange } from "@/features/transactions/components/date-range-picker";
import { TransactionsFilterModal } from "./transactions-filter-modal";

export type FilterKindBadge = "all" | "withdrawal" | "deposit" | "bonus";

export interface TransactionsUserFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  kind: FilterKindBadge;
  onKindChange: (value: FilterKindBadge) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  status: TransactionStatus | "all";
  onStatusChange: (status: TransactionStatus | "all") => void;
}

const KIND_BADGES: { id: FilterKindBadge; label: string }[] = [
  { id: "all", label: "All" },
  { id: "withdrawal", label: "Withdrawal" },
  { id: "deposit", label: "Deposit" },
  { id: "bonus", label: "Bonus" },
];

export function TransactionsUserFilterBar({
  search,
  onSearchChange,
  kind,
  onKindChange,
  dateRange,
  onDateRangeChange,
  status,
  onStatusChange,
}: TransactionsUserFilterBarProps) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const hasDialogFilters = Boolean(
    dateRange.from || dateRange.to || status !== "all",
  );

  const handleApplyModal = (
    newDateRange: DateRange,
    newStatus: TransactionStatus | "all",
  ) => {
    onDateRangeChange(newDateRange);
    onStatusChange(newStatus);
  };

  const handleResetModal = () => {
    onDateRangeChange({});
    onStatusChange("all");
  };

  return (
    <div className="space-y-2">
      {/* 1. List of badges for filtering */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
        {KIND_BADGES.map((badge) => {
          const isActive = kind === badge.id;
          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => onKindChange(badge.id)}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-1 text-[11px] font-bold whitespace-nowrap transition-all select-none",
                isActive
                  ? "border-foreground bg-foreground text-background shadow-2xs"
                  : "border-border/70 bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              {badge.label}
            </button>
          );
        })}
      </div>

      {/* 2. Search box + Filter modal button */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <IconSearch className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search transactions"
            className="h-8.5 rounded-xl bg-card pr-7 pl-8 text-xs font-medium"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className={cn(
            "relative h-8.5 shrink-0 cursor-pointer gap-1.5 rounded-xl border px-2.5 text-xs font-semibold",
            hasDialogFilters
              ? "border-primary/50 bg-primary/10 text-primary hover:bg-primary/15"
              : "border-border/70 bg-card text-foreground hover:bg-muted",
          )}
          aria-label="Filter transactions"
        >
          <IconAdjustmentsHorizontal className="size-4" />
          <span className="hidden sm:inline">Filter</span>
          {hasDialogFilters && (
            <span className="size-1.5 shrink-0 rounded-full bg-primary" />
          )}
        </Button>
      </div>

      <TransactionsFilterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        dateRange={dateRange}
        status={status}
        onApply={handleApplyModal}
        onReset={handleResetModal}
      />
    </div>
  );
}
