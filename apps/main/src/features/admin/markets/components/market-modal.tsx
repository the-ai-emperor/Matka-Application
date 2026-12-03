"use client";

import * as React from "react";
import { IconCalendar, IconLoader2 } from "@tabler/icons-react";
import type { CreateMarketInput } from "@repo/markets/schemas";
import type { Market } from "@repo/markets/types";
import { WEEKDAYS } from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { Input } from "@repo/ui/components/ui/input";
import { ToggleSwitch } from "@/features/admin/components/toggle-switch";

interface MarketModalProps {
  isOpen: boolean;
  onClose: () => void;
  market: Market | null;
  onSave: (data: CreateMarketInput) => Promise<void>;
  isPending?: boolean;
  onManageHolidays?: (market: Market) => void;
}

function MarketModalForm({
  onClose,
  market,
  onSave,
  isPending,
  onManageHolidays,
}: Omit<MarketModalProps, "isOpen">) {
  const [name, setName] = React.useState(market?.name ?? "");
  const [openingTime, setOpeningTime] = React.useState(
    market ? market.openingTime.slice(0, 5) : "09:00",
  );
  const [closingTime, setClosingTime] = React.useState(
    market ? market.closingTime.slice(0, 5) : "21:00",
  );
  const [isActive, setIsActive] = React.useState(market?.isActive ?? true);
  const [isHoliday, setIsHoliday] = React.useState(market?.isHoliday ?? false);
  const [weeklyHolidays, setWeeklyHolidays] = React.useState<string[]>(
    market?.weeklyHolidays ?? [],
  );
  const [error, setError] = React.useState<string | null>(null);

  const toggleDay = (day: string) => {
    setWeeklyHolidays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Market name is required");
      return;
    }
    if (!openingTime || !closingTime) {
      setError("Both times are required");
      return;
    }

    try {
      await onSave({
        name: name.trim(),
        openingTime: `${openingTime}:00`,
        closingTime: `${closingTime}:00`,
        isActive,
        isHoliday,
        weeklyHolidays,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save market");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5 text-xs"
    >
      {error ? (
        <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2 text-destructive">
          {error}
        </div>
      ) : null}

      <div className="space-y-1">
        <label className="font-semibold text-foreground">Market Name</label>
        <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="font-semibold text-foreground">Opening Time</label>
          <Input
            type="time"
            className="mt-1"
            value={openingTime}
            onChange={(e) => setOpeningTime(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-foreground">Closing Time</label>
          <Input
            type="time"
            className="mt-1"
            value={closingTime}
            onChange={(e) => setClosingTime(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold text-foreground">Weekly Holidays</label>
        <div className="mt-1 flex flex-wrap gap-1">
          {WEEKDAYS.map(({ key, label }) => (
            <button
              type="button"
              key={key}
              onClick={() => toggleDay(key)}
              className={`rounded border px-2 py-0.5 text-xs ${
                weeklyHolidays.includes(key)
                  ? "border-purple-500/40 bg-purple-500/20 font-semibold text-purple-400"
                  : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/50 pt-2.5">
        <div className="flex items-center gap-2">
          <ToggleSwitch
            checked={isActive}
            onChange={setIsActive}
            activeColor="bg-emerald-500"
            ariaLabel="Active"
          />
          <span className="text-foreground">Active</span>
        </div>
        <div className="flex items-center gap-2">
          <ToggleSwitch
            checked={isHoliday}
            onChange={setIsHoliday}
            activeColor="bg-purple-500"
            ariaLabel="Emergency Holiday"
          />
          <span className="text-foreground">Emergency Holiday</span>
        </div>
      </div>

      <DialogFooter className="flex-row items-center justify-between gap-2 border-t border-border/50 pt-2 sm:justify-between">
        <div>
          {market && onManageHolidays ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onManageHolidays(market);
              }}
              className="h-8 cursor-pointer gap-1.5 border-blue-500/30 text-xs text-blue-400 hover:bg-blue-500/10"
            >
              <IconCalendar className="size-3.5" />
              <span>Manage Date Holidays</span>
            </Button>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isPending}
          >
            {isPending ? (
              <IconLoader2 className="mr-1.5 size-3.5 animate-spin" />
            ) : null}
            {market ? "Save" : "Create"}
          </Button>
        </div>
      </DialogFooter>
    </form>
  );
}

export function MarketModal({
  isOpen,
  onClose,
  market,
  onSave,
  isPending = false,
  onManageHolidays,
}: MarketModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{market ? "Edit Market" : "Create Market"}</DialogTitle>
        </DialogHeader>

        {isOpen ? (
          <MarketModalForm
            key={market?.id ?? "new"}
            onClose={onClose}
            market={market}
            onSave={onSave}
            isPending={isPending}
            onManageHolidays={onManageHolidays}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
