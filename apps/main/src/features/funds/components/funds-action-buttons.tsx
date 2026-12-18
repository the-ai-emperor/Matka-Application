"use client";

import * as React from "react";
import { IconArrowUpRight, IconLock, IconPlus } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";

export interface FundsActionButtonsProps {
  onOpenDeposit: () => void;
  onOpenWithdrawal: () => void;
  isLocked?: boolean;
  isAccountLocked?: boolean;
  isWalletFrozen?: boolean;
  isWithdrawalBlocked?: boolean;
}

export function FundsActionButtons({
  onOpenDeposit,
  onOpenWithdrawal,
  isLocked = false,
  isAccountLocked = false,
  isWalletFrozen = false,
  isWithdrawalBlocked = false,
}: FundsActionButtonsProps) {
  const depositDisabled = isLocked || isAccountLocked || isWalletFrozen;
  const withdrawDisabled = isLocked || isAccountLocked || isWalletFrozen;

  return (
    <div className="space-y-1">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          onClick={onOpenDeposit}
          disabled={depositDisabled}
          className="h-10 cursor-pointer gap-1.5 rounded-xl border border-emerald-600 bg-emerald-600 text-xs font-bold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
        >
          <div className="flex size-4.5 items-center justify-center rounded-full bg-white/20">
            <IconPlus className="size-3 stroke-[2.5]" />
          </div>
          <span>Deposit</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onOpenWithdrawal}
          disabled={withdrawDisabled}
          className="h-10 cursor-pointer gap-1.5 rounded-xl border border-border/80 text-xs font-bold transition-all hover:bg-muted/80 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
        >
          <div className="flex size-4.5 items-center justify-center rounded-full bg-muted-foreground/10">
            {isAccountLocked || isWalletFrozen || isWithdrawalBlocked ? (
              <IconLock className="size-3 stroke-[2.5] text-destructive" />
            ) : (
              <IconArrowUpRight className="size-3 stroke-[2.5] text-foreground" />
            )}
          </div>
          <span>Withdraw</span>
        </Button>
      </div>
    </div>
  );
}
