"use client";

import * as React from "react";
import { formatRupeesNumber } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";

export interface AmountQuickChipsProps {
  amount: number;
  onAmountChange: (amount: number) => void;
  maxAmount?: number;
  quickIncrements?: number[];
}

const DEFAULT_INCREMENTS = [100, 500, 1000, 2000, 5000];

export function AmountQuickChips({
  amount,
  onAmountChange,
  maxAmount,
  quickIncrements = DEFAULT_INCREMENTS,
}: AmountQuickChipsProps) {
  const handleAdd = (val: number) => {
    const next = amount + val;
    if (typeof maxAmount === "number" && next > maxAmount) {
      onAmountChange(maxAmount);
    } else {
      onAmountChange(next);
    }
  };

  const handleClear = () => {
    onAmountChange(0);
  };

  return (
    <div className="grid w-full grid-cols-3 gap-2 pt-1">
      {quickIncrements.map((val) => (
        <Button
          key={val}
          type="button"
          variant="outline"
          onClick={() => handleAdd(val)}
          className="h-10 cursor-pointer rounded-xl border border-border/70 bg-card px-2 font-mono text-xs font-bold shadow-2xs transition-all select-none hover:border-primary/60 hover:bg-primary/10 hover:text-primary active:scale-95 sm:h-11 sm:text-sm"
        >
          +₹{formatRupeesNumber(val)}
        </Button>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={handleClear}
        disabled={!amount}
        className="h-10 cursor-pointer rounded-xl border border-border/70 bg-card px-2 text-xs font-bold text-muted-foreground shadow-2xs transition-all select-none hover:border-destructive/60 hover:bg-destructive/10 hover:text-destructive active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 sm:text-sm"
      >
        Clear
      </Button>
    </div>
  );
}
