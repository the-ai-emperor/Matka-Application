"use client";

import * as React from "react";
import { IconLock } from "@tabler/icons-react";
import { formatRupees } from "@repo/transactions/utils";
import { Card, CardContent } from "@repo/ui/components/ui/card";

export interface FundsStatsCardProps {
  balance: number;
  isAccountActive: boolean;
  isWalletFrozen: boolean;
  lowBalanceThreshold?: number;
}

export function FundsStatsCard({
  balance,
  isAccountActive,
  isWalletFrozen,
  lowBalanceThreshold = 100,
}: FundsStatsCardProps) {
  const isLocked = !isAccountActive || isWalletFrozen;
  const isLowBalance = balance < lowBalanceThreshold;

  return (
    <Card className="relative overflow-hidden border-border/70 bg-linear-to-br from-card via-card to-muted/20 shadow-xs">
      <CardContent className="space-y-3 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0 space-y-1">
            <span className="text-xs font-semibold text-muted-foreground">
              Total Balance
            </span>
            <h2
              className={
                isLowBalance
                  ? "truncate font-mono text-2xl font-extrabold tracking-tight text-rose-500 sm:text-3xl"
                  : "truncate font-mono text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
              }
            >
              {formatRupees(balance)}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                isLocked
                  ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
                  : "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
              }`}
            >
              {isLocked ? (
                <>
                  <IconLock className="size-3.5" />
                  <span>{isWalletFrozen ? "Frozen" : "Deactivated"}</span>
                </>
              ) : (
                <>
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                  <span>Active</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border/40 pt-2 text-xs">
          <span className="font-medium text-muted-foreground">
            Wallet Status:
          </span>
          <span
            className={
              isWalletFrozen
                ? "font-mono font-bold text-rose-500"
                : "font-mono font-bold text-emerald-500 dark:text-emerald-400"
            }
          >
            {isWalletFrozen ? "Frozen" : "Active"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

