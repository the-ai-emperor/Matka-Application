"use client";

import { cn } from "@repo/ui/lib/utils";
import type { ChipMode } from "./game-amount-chips";

export interface InlineBidCellProps {
  label: string;
  amount: number;
  selectedAmount: number;
  mode: ChipMode;
  disabled?: boolean;
  onUpdateAmount: (label: string, nextAmount: number) => void;
}

export function InlineBidCell({
  label,
  amount,
  selectedAmount,
  mode,
  disabled,
  onUpdateAmount,
}: InlineBidCellProps) {
  const hasBet = amount > 0;

  const handleDigitClick = () => {
    if (disabled) return;
    const next =
      mode === "add"
        ? amount + selectedAmount
        : Math.max(0, amount - selectedAmount);
    onUpdateAmount(label, next);
  };

  const handleInputChange = (rawValue: string) => {
    if (disabled) return;
    const sanitized = rawValue.replace(/[^0-9]/g, "");
    const parsed = sanitized === "" ? 0 : Number.parseInt(sanitized, 10);
    onUpdateAmount(label, Number.isNaN(parsed) ? 0 : parsed);
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl border p-1.5 shadow-2xs transition-all",
        hasBet
          ? "border-primary/40 bg-primary/5 shadow-xs ring-1 ring-primary/20"
          : "border-border/70 bg-card hover:border-border",
      )}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={handleDigitClick}
        className={cn(
          "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg font-mono text-xs font-bold transition-all select-none sm:text-sm",
          hasBet
            ? "scale-102 bg-primary text-primary-foreground shadow-xs"
            : "border border-border/60 bg-muted text-foreground hover:bg-muted/80 active:scale-95",
        )}
      >
        {label}
      </button>

      <div className="relative min-w-0 flex-1">
        <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-[11px] font-bold text-muted-foreground select-none">
          ₹
        </span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label={`Stake for ${label}`}
          disabled={disabled}
          value={hasBet ? String(amount) : ""}
          onChange={(e) => handleInputChange(e.target.value)}
          className={cn(
            "h-8 w-full rounded-lg border bg-background pr-2 pl-5 font-mono text-xs font-bold text-foreground transition-colors",
            "focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-50",
            hasBet ? "border-primary/50 text-primary" : "border-border/60",
          )}
        />
      </div>
    </div>
  );
}
