"use client";

import * as React from "react";
import { IconAlertTriangle, IconCheck, IconLoader2 } from "@tabler/icons-react";
import type { PreviewResultStats } from "@repo/markets/types";
import { deriveResultDigits, formatResultString } from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";

export interface DeclareResultDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "half" | "full" | null;
  marketName: string;
  resultDate: string;
  stats?: PreviewResultStats | null;
  openPanna?: string;
  closePanna?: string;
  onConfirm: () => Promise<void>;
  isPending: boolean;
  errorMessage?: string | null;
}

export function DeclareResultDialog({
  isOpen,
  onClose,
  mode,
  marketName,
  resultDate,
  stats,
  openPanna,
  closePanna,
  onConfirm,
  isPending,
  errorMessage,
}: DeclareResultDialogProps) {
  if (!mode) return null;
  const isHalf = mode === "half";
  const digits = deriveResultDigits(openPanna, isHalf ? null : closePanna);
  const outcome = formatResultString({
    openPanna: openPanna || null,
    closePanna: isHalf ? null : closePanna || null,
    openDigit: digits.openDigit,
    closeDigit: digits.closeDigit,
  });

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto p-4 sm:max-w-sm sm:p-5">
        <DialogHeader>
          <DialogTitle className="font-heading text-base font-bold">
            {isHalf ? "Confirm Half Result" : "Confirm Full Result"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
            <IconAlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-500" />
            <div className="space-y-1 text-xs">
              <span className="block font-bold text-foreground">
                Irreversible Financial Action
              </span>
              <span className="block text-muted-foreground">
                {isHalf
                  ? "Declaring half result locks open panna and credits all winning open-session bets to user balances immediately."
                  : "Declaring full result locks close panna, completes the round, and settles all remaining market bets immediately."}
              </span>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-border/70 bg-muted/30 p-3 font-mono text-xs">
            <div className="flex justify-between">
              <span className="font-sans text-muted-foreground">Market</span>
              <span className="font-bold text-foreground">{marketName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-muted-foreground">Date</span>
              <span className="font-bold text-foreground">{resultDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-muted-foreground">Outcome</span>
              <span className="font-black text-primary">{outcome}</span>
            </div>
            {stats && (
              <>
                <div className="flex justify-between">
                  <span className="font-sans text-muted-foreground">
                    Winning Bets
                  </span>
                  <span className="font-bold text-emerald-500">
                    {stats.winningBetsCount}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border/50 pt-1.5">
                  <span className="font-sans text-muted-foreground">
                    Total Payout
                  </span>
                  <span className="font-black text-purple-400">
                    ₹{Number(stats.totalPayout).toLocaleString("en-IN")}
                  </span>
                </div>
              </>
            )}
          </div>

          {errorMessage && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
              {errorMessage}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 border-t border-border/50 pt-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isPending}
            className="cursor-pointer border-primary/40 text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => void onConfirm()}
            disabled={isPending}
            className="cursor-pointer gap-1.5 border border-primary text-xs font-bold"
          >
            {isPending ? (
              <IconLoader2 className="size-3.5 animate-spin" />
            ) : (
              <IconCheck className="size-3.5" />
            )}
            <span>
              {isPending
                ? "Declaring..."
                : isHalf
                  ? "Confirm Half Result"
                  : "Confirm Full Result"}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

