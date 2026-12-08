"use client";

import * as React from "react";
import { IconAlertTriangle, IconLoader2 } from "@tabler/icons-react";
import type { BonusItem } from "@repo/bonuses/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";

interface BonusDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  bonus: BonusItem | null;
  onConfirm: (id: string) => Promise<void>;
  isPending?: boolean;
}

export function BonusDeleteModal({
  isOpen,
  onClose,
  bonus,
  onConfirm,
  isPending = false,
}: BonusDeleteModalProps) {
  if (!bonus) return null;

  const handleDelete = async () => {
    await onConfirm(bonus.id);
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
          <DialogTitle>Delete Bonus Campaign</DialogTitle>
        </DialogHeader>

        <div className="space-y-3.5 text-xs">
          <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-foreground">
            <IconAlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div className="space-y-1">
              <p className="font-semibold text-destructive">
                Are you sure you want to delete this campaign?
              </p>
              <p className="text-[11px] text-muted-foreground">
                This will remove{" "}
                <strong className="text-foreground">{bonus.name}</strong> and
                disable further automatic payouts for this campaign.
              </p>
            </div>
          </div>

          <DialogFooter className="border-t border-border/50 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => void handleDelete()}
              disabled={isPending}
            >
              {isPending ? (
                <IconLoader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : null}
              <span>{isPending ? "Deleting..." : "Delete Campaign"}</span>
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

