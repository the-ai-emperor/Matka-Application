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
}

export function FundsActionButtons({
  onOpenDeposit,
  onOpenWithdrawal,
  isLocked = false,
  isAccountLocked = false,
  isWalletFrozen = false,
}: FundsActionButtonsProps) {
  const disabled = isLocked || isAccountLocked || isWalletFrozen;

  return (
    <div className="space-y-1">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          onClick={onOpenDeposit}
          disabled={disabled}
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
          disabled={disabled}
          className="h-10 cursor-pointer gap-1.5 rounded-xl border border-border/80 text-xs font-bold transition-all hover:bg-muted/80 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
        >
          <div className="flex size-4.5 items-center justify-center rounded-full bg-muted-foreground/10">
            {isAccountLocked || isWalletFrozen ? (
              <IconLock className="size-3 stroke-[2.5] text-destructive" />
            ) : (
              <IconArrowUpRight className="size-3 stroke-[2.5] text-foreground" />
            )}
          </div>
          <span>Withdraw</span>
        </Button>
      </div>

      {isWalletFrozen ? (
        <p className="px-2 py-0.5 text-center text-[11px] font-medium text-destructive">
          Your wallet is frozen. No transactions can happen from this wallet.
        </p>
      ) : isAccountLocked ? (
        <p className="px-2 py-0.5 text-center text-[11px] font-medium text-destructive">
          Your account is deactivated. Wallet withdrawal and deposit activities
          are locked.
        </p>
      ) : isLocked ? (
        <p className="px-2 py-0.5 text-center text-[11px] font-medium text-muted-foreground">
          Certain fund actions are temporarily restricted during scheduled
          maintenance.
        </p>
      ) : null}
    </div>
  );
}
