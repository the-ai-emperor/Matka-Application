"use client";

import { IconCircleCheck, IconRotate } from "@tabler/icons-react";
import { formatIndianNumber } from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";

export interface GameActionBarProps {
  totalStakeRupees: number;
  betCount: number;
  minBidRupees: number;
  hasInvalidMinBid: boolean;
  onClear: () => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export function GameActionBar({
  totalStakeRupees,
  betCount,
  minBidRupees,
  hasInvalidMinBid,
  onClear,
  onSubmit,
  disabled,
}: GameActionBarProps) {
  const hasBets = betCount > 0 && totalStakeRupees > 0;
  const canSubmit = hasBets && !hasInvalidMinBid && !disabled;

  return (
    <div className="pointer-events-none fixed right-0 bottom-16 left-0 z-30 w-full px-3 pb-2">
      <div className="pointer-events-auto mx-auto w-full max-w-4xl space-y-2.5 rounded-xl border border-border/80 bg-card/95 p-3 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between text-xs">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
              Total Bids
            </span>
            <div className="font-mono text-lg font-black text-foreground">
              {betCount}
            </div>
          </div>

          <div className="space-y-0.5 text-right">
            <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
              Amount to Bet ({betCount} {betCount === 1 ? "Bid" : "Bids"})
            </span>
            <div className="font-mono text-lg font-black text-foreground">
              ₹{formatIndianNumber(totalStakeRupees)}
            </div>
          </div>
        </div>

        {hasBets && hasInvalidMinBid && (
          <p className="text-[11px] font-medium text-destructive">
            Minimum stake is ₹{formatIndianNumber(minBidRupees)} per bid.
          </p>
        )}

        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!hasBets || disabled}
            onClick={onClear}
            className="h-10 shrink-0 cursor-pointer gap-1 border border-border px-3 text-xs text-muted-foreground hover:border-destructive/50 hover:text-destructive"
          >
            <IconRotate className="size-3.5" />
            <span>Clear</span>
          </Button>

          <Button
            type="button"
            variant="default"
            disabled={!canSubmit}
            onClick={onSubmit}
            className="h-10 flex-1 cursor-pointer gap-1.5 border border-primary font-bold shadow-xs disabled:border-border"
          >
            <IconCircleCheck className="size-4" />
            <span>Submit</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
