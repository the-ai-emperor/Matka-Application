"use client";

import Link from "next/link";
import { IconCircleCheckFilled, IconPlus } from "@tabler/icons-react";
import { formatIndianNumber } from "@repo/markets/utils";
import { Button, buttonVariants } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { cn } from "@repo/ui/lib/utils";

export interface GameSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  marketId: string;
  marketName: string;
  gameName: string;
  sessionLabel?: string;
  submittedBids: number;
  submittedAmount: number;
}

export function GameSuccessDialog({
  open,
  onOpenChange,
  marketId,
  marketName,
  gameName,
  sessionLabel,
  submittedBids,
  submittedAmount,
}: GameSuccessDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Bets Placed Successfully!</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex flex-col items-center justify-center space-y-1.5 text-center">
            <IconCircleCheckFilled className="size-12 text-emerald-500 animate-in zoom-in-50 duration-200" />
            <h3 className="text-base font-bold text-foreground">
              ₹{formatIndianNumber(submittedAmount)} Bid Submitted
            </h3>
          </div>

          <div className="space-y-1.5 rounded-xl border border-border/50 bg-muted/40 p-3 text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Market:</span>
              <span className="font-bold text-foreground uppercase">
                {marketName}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Game:</span>
              <span className="font-semibold text-foreground">
                {gameName}
                {sessionLabel ? ` (${sessionLabel})` : ""}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Total Bids:</span>
              <span className="font-mono font-bold text-foreground">
                {submittedBids}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Bid Amount:</span>
              <span className="font-mono font-bold text-foreground">
                ₹{formatIndianNumber(submittedAmount)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <Link
              href="/bids"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 border border-border text-xs font-semibold",
              )}
            >
              <span>View Bid History</span>
            </Link>

            <Link
              href={`/market?id=${encodeURIComponent(marketId)}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 border border-border text-xs font-semibold",
              )}
            >
              <span>All Games</span>
            </Link>
          </div>

          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="w-full gap-1.5 text-xs font-semibold"
          >
            <IconPlus className="size-3.5" />
            <span>Play More</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
