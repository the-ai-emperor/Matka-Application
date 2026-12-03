"use client";

import * as React from "react";
import { IconAlertTriangle, IconLoader2 } from "@tabler/icons-react";
import type { GameRate } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";

interface GameRateDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  rate: GameRate | null;
  onConfirm: (id: string) => Promise<void>;
  isPending?: boolean;
}

export function GameRateDeleteModal({
  isOpen,
  onClose,
  rate,
  onConfirm,
  isPending = false,
}: GameRateDeleteModalProps) {
  if (!rate) return null;

  const handleDelete = async () => {
    await onConfirm(rate.id);
    onClose();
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
          <DialogTitle>Delete Game Rate</DialogTitle>
        </DialogHeader>

        <div className="space-y-3.5 text-xs">
          <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-foreground">
            <IconAlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div className="space-y-1">
              <p className="font-semibold text-destructive">
                Are you sure you want to delete this game rate?
              </p>
              <p className="text-[11px] text-muted-foreground">
                This will remove the payout rate for{" "}
                <strong className="text-foreground">{rate.gameName}</strong> (
                {rate.gameType}). Users will not be able to place bids on this
                game.
              </p>
            </div>
          </div>

          <DialogFooter className="border-t border-border/50 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? (
                <IconLoader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : null}
              Delete
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
