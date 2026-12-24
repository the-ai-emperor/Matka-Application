"use client";

import * as React from "react";
import { IconAlertTriangle } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { deleteAdminBetAction } from "../actions/admin-bids.actions";

export interface DeleteBetModalProps {
  bet: MarketBetWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
  onDeleted: (deletedId: string) => void;
}

export function DeleteBetModal({
  bet,
  isOpen,
  onClose,
  onDeleted,
}: DeleteBetModalProps) {
  const { executeAsync, isExecuting } = useAction(deleteAdminBetAction);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setError(null);
  }, [bet]);

  if (!bet) return null;

  const isPending = bet.winStatus === "pending";
  const stakeFormatted = formatRupees(bet.amount);

  const handleDelete = async () => {
    setError(null);
    const res = await executeAsync({ id: bet.id });
    if (res?.serverError?.message) {
      setError(res.serverError.message);
      return;
    }
    if (res?.data) {
      onDeleted(res.data.id);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold">Delete Bet</DialogTitle>
          <DialogDescription className="text-xs">
            Permanent removal from ledger
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 text-xs">
          {error && (
            <div className="rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3">
            <IconAlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div className="space-y-1 text-amber-700 dark:text-amber-400">
              <p className="font-semibold">
                Are you sure you want to delete this bet?
              </p>
              {isPending ? (
                <p className="text-[11px] leading-relaxed">
                  Because this bet is in{" "}
                  <strong className="underline">Pending</strong> status,
                  deleting it will automatically refund{" "}
                  <strong className="font-bold">{stakeFormatted}</strong> back
                  to the player&apos;s wallet.
                </p>
              ) : (
                <p className="text-[11px] leading-relaxed">
                  This bet is already settled ({bet.winStatus}). Deleting it
                  will remove the bet record permanently.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5 rounded-lg border border-border/50 bg-muted/40 p-2.5 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Player:</span>
              <span className="font-semibold text-foreground">
                {bet.user?.name || bet.user?.phone || "User"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Market:</span>
              <span className="font-semibold text-foreground">
                {bet.market?.name || "Market"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Game &amp; Option:</span>
              <span className="font-semibold text-foreground">
                {bet.gameName} ({bet.primaryOption}
                {bet.secondaryOption ? ` × ${bet.secondaryOption}` : ""})
              </span>
            </div>
            <div className="flex justify-between">
              <span>Stake:</span>
              <span className="font-bold text-foreground">
                {stakeFormatted}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-8 border border-border text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isExecuting}
            onClick={() => void handleDelete()}
            className="h-8 text-xs"
          >
            {isExecuting ? "Deleting..." : "Confirm Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
