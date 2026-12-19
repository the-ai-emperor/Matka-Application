"use client";

import type { ResolvedSettingItem } from "@repo/settings/types";
import {
  formatWithdrawalTimeWindowLabel,
  normalizeWithdrawalTimeWindow,
} from "@repo/settings/withdrawal-time";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { cn } from "@repo/ui/lib/utils";

interface SettingInfoDialogProps {
  item: ResolvedSettingItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function SettingInfoDialog({
  item,
  isOpen,
  onClose,
}: SettingInfoDialogProps) {
  if (!item) return null;

  const renderValueDisplay = () => {
    if (item.valueType === "boolean") {
      const boolVal = Boolean(item.value);
      return (
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-md border px-2.5 py-1 text-xs font-bold tracking-wider uppercase",
              boolVal
                ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                : "border-border/50 bg-muted text-muted-foreground",
            )}
          >
            {boolVal ? "Enabled" : "Disabled"}
          </span>
        </div>
      );
    }

    if (item.valueType === "number") {
      return (
        <div className="rounded-lg border border-border/50 bg-muted/40 p-3 font-mono text-base font-bold text-foreground">
          {Number(item.value).toLocaleString()}
        </div>
      );
    }

    if (item.slug === "withdrawal_time_window") {
      const label = formatWithdrawalTimeWindowLabel(
        normalizeWithdrawalTimeWindow(item.value),
      );
      return (
        <div className="rounded-lg border border-border/50 bg-muted/40 p-3 font-mono text-sm font-bold text-foreground">
          {label}
        </div>
      );
    }

    if (item.valueType === "json") {
      let formatted = "";
      try {
        const parsed =
          typeof item.value === "string"
            ? (JSON.parse(item.value) as unknown)
            : item.value;
        formatted = JSON.stringify(parsed, null, 2);
      } catch {
        formatted = String(item.value);
      }
      return (
        <pre className="no-scrollbar max-h-48 overflow-x-auto rounded-lg border border-border/50 bg-muted/50 p-3 font-mono text-lg leading-relaxed break-all whitespace-pre-wrap text-foreground">
          {formatted}
        </pre>
      );
    }

    return (
      <div className="rounded-lg border border-border/50 bg-muted/40 p-3 font-mono break-all text-foreground">
        {String(item.value || "—")}
      </div>
    );
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{item.label}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 ">
          <p className=" leading-relaxed text-muted-foreground">
            {item.useCase ||
              item.description ||
              "No description provided for this setting."}
          </p>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-foreground">
              Value
            </span>
            {renderValueDisplay()}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            size="sm"
            onClick={onClose}
            className="text-xs"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
