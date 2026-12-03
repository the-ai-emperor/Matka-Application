"use client";

import * as React from "react";
import type { TransactionStatus } from "@repo/transactions/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { cn } from "@repo/ui/lib/utils";
import {
  DateRangePicker,
  type DateRange,
} from "@/features/transactions/components/date-range-picker";

export interface TransactionsFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateRange: DateRange;
  status: TransactionStatus | "all";
  onApply: (dateRange: DateRange, status: TransactionStatus | "all") => void;
  onReset: () => void;
}

const STATUS_OPTIONS: { value: TransactionStatus | "all"; label: string }[] = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "success", label: "Completed" },
  { value: "failed", label: "Failed" },
];

function TransactionsFilterBody({
  onClose,
  dateRange,
  status,
  onApply,
  onReset,
}: Omit<TransactionsFilterModalProps, "isOpen">) {
  const [tempDateRange, setTempDateRange] =
    React.useState<DateRange>(dateRange);
  const [tempStatus, setTempStatus] = React.useState<TransactionStatus | "all">(
    status,
  );

  const handleApply = () => {
    onApply(tempDateRange, tempStatus);
    onClose();
  };

  const handleReset = () => {
    onReset();
    onClose();
  };

  return (
    <>
      <div className="space-y-4">
        {/* Date Range Option */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Date Range
          </label>
          <DateRangePicker
            value={tempDateRange}
            onChange={setTempDateRange}
            className="w-full"
          />
        </div>

        {/* Status Option */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Status
          </label>
          <div className="grid grid-cols-2 gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = tempStatus === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTempStatus(opt.value)}
                  className={cn(
                    "h-8 cursor-pointer rounded-lg border px-2.5 text-center text-xs font-semibold transition-all select-none",
                    isSelected
                      ? "border-foreground bg-foreground font-bold text-background shadow-2xs"
                      : "border-border/60 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <DialogFooter className="flex w-full flex-row items-center justify-between pt-2 sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="h-8 cursor-pointer border border-border text-xs font-semibold"
        >
          Clear Filters
        </Button>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-8 cursor-pointer border border-border text-xs font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleApply}
            className="h-8 cursor-pointer border border-primary text-xs font-bold"
          >
            Apply
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}

export function TransactionsFilterModal({
  isOpen,
  onClose,
  dateRange,
  status,
  onApply,
  onReset,
}: TransactionsFilterModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Filter Transactions</DialogTitle>
        </DialogHeader>

        {isOpen && (
          <TransactionsFilterBody
            onClose={onClose}
            dateRange={dateRange}
            status={status}
            onApply={onApply}
            onReset={onReset}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
