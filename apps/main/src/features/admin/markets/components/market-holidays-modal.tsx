"use client";

import * as React from "react";
import { IconCalendarPlus, IconLoader2, IconTrash } from "@tabler/icons-react";
import type { CreateMarketHolidayInput } from "@repo/markets/schemas";
import type { Market, MarketHoliday } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";

interface MarketHolidaysModalProps {
  isOpen: boolean;
  onClose: () => void;
  market: Market | null;
  holidays: MarketHoliday[];
  onCreateHoliday: (data: CreateMarketHolidayInput) => Promise<void>;
  onDeleteHoliday: (id: string) => Promise<void>;
  isPending?: boolean;
}

function MarketHolidaysContent({
  onClose,
  market,
  holidays,
  onCreateHoliday,
  onDeleteHoliday,
  isPending,
}: {
  onClose: () => void;
  market: Market;
  holidays: MarketHoliday[];
  onCreateHoliday: (data: CreateMarketHolidayInput) => Promise<void>;
  onDeleteHoliday: (id: string) => Promise<void>;
  isPending: boolean;
}) {
  const [date, setDate] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const filtered = holidays.filter((h) => h.marketId === market.id);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setError("Please select a date");
      return;
    }
    if (!reason.trim()) {
      setError("Please enter a holiday reason");
      return;
    }

    try {
      await onCreateHoliday({
        marketId: market.id,
        date,
        reason: reason.trim(),
      });
      setDate("");
      setReason("");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add holiday");
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {error ? (
        <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2 text-destructive">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleAdd}
        className="space-y-2.5 rounded-lg border border-border/70 bg-muted/20 p-3"
      >
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <IconCalendarPlus className="size-3.5 text-primary" />
          <span>Add Specific Date Holiday</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Reason
            </label>
            <Input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="submit"
            size="xs"
            disabled={isPending}
          >
            {isPending ? (
              <IconLoader2 className="mr-1 size-3 animate-spin" />
            ) : null}
            Add
          </Button>
        </div>
      </form>

      <div className="space-y-1.5">
        <h4 className="font-semibold text-foreground">
          Scheduled Date Holidays ({filtered.length})
        </h4>
        {filtered.length === 0 ? (
          <p className="rounded-md border border-dashed border-border/60 py-3 text-center text-muted-foreground italic">
            No specific date holidays configured yet.
          </p>
        ) : (
          <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-md border border-border/60 bg-card p-2 transition-colors hover:bg-muted/20"
              >
                <div>
                  <span className="font-medium text-foreground">
                    {item.date}
                  </span>
                  <span className="ml-2 text-muted-foreground">
                    — {item.reason}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xs"
                  onClick={() => void onDeleteHoliday(item.id)}
                  className="border-destructive/30"
                  title="Remove Holiday"
                >
                  <IconTrash className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <DialogFooter className="border-t border-border/50 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
        >
          Close
        </Button>
      </DialogFooter>
    </div>
  );
}

export function MarketHolidaysModal({
  isOpen,
  onClose,
  market,
  holidays,
  onCreateHoliday,
  onDeleteHoliday,
  isPending = false,
}: MarketHolidaysModalProps) {
  if (!market) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {market.name} — Festival &amp; Date Holidays
          </DialogTitle>
          <DialogDescription>
            Configure specific calendar dates when this market is closed (e.g.
            festivals, maintenance).
          </DialogDescription>
        </DialogHeader>

        {isOpen ? (
          <MarketHolidaysContent
            key={market.id}
            onClose={onClose}
            market={market}
            holidays={holidays}
            onCreateHoliday={onCreateHoliday}
            onDeleteHoliday={onDeleteHoliday}
            isPending={isPending}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
