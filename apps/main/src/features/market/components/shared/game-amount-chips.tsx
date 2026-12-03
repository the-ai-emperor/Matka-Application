"use client";

import { IconMinus, IconPlus } from "@tabler/icons-react";
import { BET_AMOUNT_PRESETS } from "@repo/markets/utils";
import { cn } from "@repo/ui/lib/utils";

export type ChipMode = "add" | "remove";

export interface GameAmountChipsProps {
  selectedAmount: number;
  onSelectAmount: (amount: number) => void;
  mode: ChipMode;
  onSelectMode: (mode: ChipMode) => void;
  disabled?: boolean;
}

export function GameAmountChips({
  selectedAmount,
  onSelectAmount,
  mode,
  onSelectMode,
  disabled,
}: GameAmountChipsProps) {
  return (
    <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3 shadow-xs">
      <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
        {BET_AMOUNT_PRESETS.map((amt) => {
          const isSelected = selectedAmount === amt;
          const label = amt >= 1000 ? `${amt / 1000}k` : `${amt}`;
          return (
            <button
              key={amt}
              type="button"
              disabled={disabled}
              onClick={() => onSelectAmount(amt)}
              className={cn(
                "cursor-pointer rounded-lg border py-1.5 text-center font-mono text-xs font-bold transition-all select-none",
                isSelected
                  ? "scale-102 border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-transparent text-foreground hover:bg-primary/10 hover:text-primary",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelectMode("add")}
          className={cn(
            "flex cursor-pointer items-center gap-1 rounded-md border px-3 py-1 text-xs font-bold transition-all select-none",
            mode === "add"
              ? "border-emerald-500 bg-emerald-600 text-white shadow-xs"
              : "border-border bg-transparent text-muted-foreground hover:text-emerald-400",
          )}
        >
          <IconPlus className="size-3.5 stroke-[3]" />
          <span>Add</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelectMode("remove")}
          className={cn(
            "flex cursor-pointer items-center gap-1 rounded-md border px-3 py-1 text-xs font-bold transition-all select-none",
            mode === "remove"
              ? "border-rose-500 bg-rose-600 text-white shadow-xs"
              : "border-border bg-transparent text-muted-foreground hover:text-rose-400",
          )}
        >
          <IconMinus className="size-3.5 stroke-[3]" />
          <span>Remove</span>
        </button>
      </div>
    </div>
  );
}
