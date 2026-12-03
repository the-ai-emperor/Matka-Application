"use client";

import * as React from "react";
import { IconAlertTriangle, IconLoader2 } from "@tabler/icons-react";
import type { Market } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";

interface MarketDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  market: Market | null;
  onConfirm: (id: string) => Promise<void>;
  isPending?: boolean;
}

export function MarketDeleteModal({
  isOpen,
  onClose,
  market,
  onConfirm,
  isPending = false,
}: MarketDeleteModalProps) {
  if (!market) return null;

  const handleDelete = async () => {
    await onConfirm(market.id);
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
          <DialogTitle>Delete Market</DialogTitle>
        </DialogHeader>

        <div className="space-y-3.5 text-xs">
          <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-foreground">
            <IconAlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div className="space-y-1">
              <p className="font-semibold text-destructive">
                Are you sure you want to delete this market?
              </p>
              <p className="text-[11px] text-muted-foreground">
                This will delete{" "}
                <strong className="text-foreground">{market.name}</strong> and
                all associated scheduled holiday calendar records.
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
