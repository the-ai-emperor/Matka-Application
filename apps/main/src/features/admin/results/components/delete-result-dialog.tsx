"use client";

import * as React from "react";
import { IconAlertTriangle, IconLoader2, IconTrash } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";

export interface DeleteResultDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
  marketName: string;
  resultDate: string;
  resultOutcome?: string | null;
  errorMessage?: string | null;
}

export function DeleteResultDialog({
  isOpen,
  onClose,
  onConfirm,
  isPending,
  marketName,
  resultDate,
  resultOutcome,
  errorMessage,
}: DeleteResultDialogProps) {
  const formattedDate = React.useMemo(() => {
    if (!resultDate) return "Selected Date";
    const parts = resultDate.split("-");
    if (parts.length === 3) {
      const d = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2]),
      );
      return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
    return resultDate;
  }, [resultDate]);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <DialogContent className="border-rose-500/40 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-base font-bold">
            Delete Market Result?
          </DialogTitle>
          <DialogDescription className="text-xs">
            Revert all settled bets and winning transactions for this market
            round.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5 rounded-lg border border-border/80 bg-muted/30 p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-medium text-muted-foreground">Market:</span>
              <span className="font-heading font-bold text-foreground">
                {marketName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-muted-foreground">Date:</span>
              <span className="font-mono font-semibold text-foreground">
                {formattedDate}
              </span>
            </div>
            {resultOutcome && (
              <div className="flex items-center justify-between border-t border-border/50 pt-1">
                <span className="font-medium text-muted-foreground">
                  Outcome:
                </span>
                <span className="font-mono font-black tracking-wider text-rose-500">
                  {resultOutcome}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-[11px] text-rose-700 sm:text-xs dark:text-rose-300">
            <div className="flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
              <IconAlertTriangle className="size-4 shrink-0 text-rose-500" />
              <span>Financial &amp; Bet Reversion Impact:</span>
            </div>
            <ul className="list-inside list-disc space-y-1 text-[11px] leading-relaxed text-muted-foreground">
              <li>
                <strong className="text-foreground">All bids</strong> (won &amp;
                lost) will be immediately reset back to{" "}
                <span className="font-semibold text-amber-500">PENDING</span>.
              </li>
              <li>
                <strong className="text-foreground">Winning payouts</strong>{" "}
                will be deducted from players&apos; wallet balances and their
                win transactions removed.
              </li>
              <li>
                You will be immediately redirected to the{" "}
                <strong className="text-foreground">Declare Result</strong> page
                to declare the correct result.
              </li>
            </ul>
          </div>

          {errorMessage && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
              {errorMessage}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isPending}
            className="h-8 cursor-pointer px-3 text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={onConfirm}
            disabled={isPending}
            className="h-8 cursor-pointer gap-1.5 border border-rose-500/40 px-3 text-xs font-semibold shadow-sm"
          >
            {isPending ? (
              <>
                <IconLoader2 className="size-3.5 animate-spin" />
                <span>Deleting &amp; Reverting...</span>
              </>
            ) : (
              <>
                <IconTrash className="size-3.5" />
                <span>Delete &amp; Revert Bids</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

