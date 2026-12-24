"use client";

import * as React from "react";
import { IconLoader2 } from "@tabler/icons-react";
import type { BonusItem } from "@repo/bonuses/types";
import type { Market } from "@repo/markets/types";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { Button } from "@repo/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/ui/dialog";
import { ToggleSwitch } from "@/features/admin/components/toggle-switch";
import { BonusFormFields, type BonusFormData } from "./bonus-form-fields";

export interface BonusModalSavePayload {
  kind: BonusItem["kind"];
  name: string;
  about: string;
  bonusAmountRupees: number;
  minTriggerAmountRupees: number;
  claimLimit: number | null;
  validFrom: string;
  validTill: string | null;
  isActive: boolean;
  isFeatured: boolean;
  showAt: string[];
  marketId: string | null;
}

interface BonusFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  bonus: BonusItem | null;
  markets: Market[];
  onSave: (payload: BonusModalSavePayload, editId?: string) => Promise<void>;
  isPending?: boolean;
}

function buildInitialData(bonus: BonusItem | null): BonusFormData {
  const today = getTodayIstDateString();
  if (!bonus) {
    return {
      kind: "welcome",
      name: "",
      about: "",
      bonusRupees: "50",
      minTriggerRupees: "100",
      claimLimit: "",
      validFrom: today,
      validTill: "",
      isActive: true,
      isFeatured: false,
      showAt: ["/"],
      marketId: "",
    };
  }

  return {
    kind: bonus.kind,
    name: bonus.name,
    about: bonus.about,
    bonusRupees: String(bonus.bonusAmountRupees),
    minTriggerRupees: String(bonus.minTriggerAmountRupees),
    claimLimit: bonus.claimLimit !== null ? String(bonus.claimLimit) : "",
    validFrom: bonus.validFrom ? bonus.validFrom.slice(0, 10) : today,
    validTill: bonus.validTill ? bonus.validTill.slice(0, 10) : "",
    isActive: bonus.isActive,
    isFeatured: bonus.isFeatured,
    showAt: bonus.showAt ?? [],
    marketId: bonus.marketId ?? "",
  };
}

function BonusModalInner({
  onClose,
  bonus,
  markets,
  onSave,
  isPending,
}: Omit<BonusFormModalProps, "isOpen">) {
  const isEdit = Boolean(bonus);
  const [data, setData] = React.useState<BonusFormData>(() =>
    buildInitialData(bonus),
  );
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.name.trim()) {
      setError("Campaign name is required");
      return;
    }

    const bonusAmountRupees = Math.max(
      1,
      Math.round(Number(data.bonusRupees) || 0),
    );
    const showMinTrigger =
      data.kind === "min_bet_amount" || data.kind === "min_deposit_amount";
    const minTriggerAmountRupees = showMinTrigger
      ? Math.max(0, Math.round(Number(data.minTriggerRupees) || 0))
      : 0;
    const isMarketEligible =
      data.kind === "first_bet" || data.kind === "min_bet_amount";

    try {
      setError(null);
      await onSave(
        {
          kind: data.kind,
          name: data.name.trim(),
          about: data.about.trim(),
          bonusAmountRupees,
          minTriggerAmountRupees,
          claimLimit:
            data.claimLimit.trim() === ""
              ? null
              : Math.max(1, parseInt(data.claimLimit, 10) || 1),
          validFrom: data.validFrom || getTodayIstDateString(),
          validTill: data.validTill.trim() ? data.validTill.trim() : null,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          showAt: data.showAt,
          marketId:
            isMarketEligible && data.marketId.trim()
              ? data.marketId.trim()
              : null,
        },
        bonus?.id,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save bonus");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      {error && (
        <div className="rounded-md border border-destructive/20 bg-destructive/10 p-2 text-xs text-destructive">
          {error}
        </div>
      )}

      <BonusFormFields
        data={data}
        markets={markets}
        onChange={setData}
      />

      <DialogFooter className="flex w-full items-center justify-between border-t border-border/50 pt-3 sm:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <ToggleSwitch
              checked={data.isActive}
              onChange={(isActive) =>
                setData((prev) => ({ ...prev, isActive }))
              }
              size="sm"
              ariaLabel="Campaign active status"
            />
            <span className="text-xs font-medium text-foreground">
              {data.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ToggleSwitch
              checked={data.isFeatured}
              onChange={(isFeatured) =>
                setData((prev) => ({ ...prev, isFeatured }))
              }
              size="sm"
              ariaLabel="Feature bonus on home popup"
            />
            <span className="text-xs font-medium text-foreground">
              Featured
            </span>
          </div>
        </div>

        <div className="flex gap-2">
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
            type="submit"
            size="sm"
            disabled={isPending || !data.name.trim()}
          >
            {isPending ? (
              <IconLoader2 className="mr-1.5 size-3.5 animate-spin" />
            ) : null}
            <span>
              {isPending
                ? "Saving..."
                : isEdit
                  ? "Update Campaign"
                  : "Create Campaign"}
            </span>
          </Button>
        </div>
      </DialogFooter>
    </form>
  );
}

export function BonusFormModal({
  isOpen,
  onClose,
  bonus,
  markets,
  onSave,
  isPending = false,
}: BonusFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {bonus ? "Edit Bonus Campaign" : "Create New Bonus"}
          </DialogTitle>
        </DialogHeader>

        {isOpen ? (
          <BonusModalInner
            key={bonus?.id ?? "new"}
            onClose={onClose}
            bonus={bonus}
            markets={markets}
            onSave={onSave}
            isPending={isPending}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
