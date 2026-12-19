"use client";

import * as React from "react";
import {
  IconArrowUpRight,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCopy,
  IconLock,
  IconLockOpen,
  IconMinus,
  IconPlus,
} from "@tabler/icons-react";
import type { AdminAuthUser } from "@repo/auth/types";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function formatDurationSince(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

function formatWalletAge(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return "< 1 hour";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

export interface UserWalletTabProps {
  user: AdminAuthUser;
  onOpenWalletStatus: () => void;
  onOpenWithdrawalAccess: () => void;
  onOpenAddFunds: () => void;
  onOpenDeductFunds: () => void;
}

export function UserWalletTab({
  user,
  onOpenWalletStatus,
  onOpenWithdrawalAccess,
  onOpenAddFunds,
  onOpenDeductFunds,
}: UserWalletTabProps) {
  const [copied, setCopied] = React.useState(false);
  const w = user.wallet;
  const isWalletFrozen = user.walletStatus !== "active";
  const isWithdrawalEnabled = user.isWithdrawalEnabled;

  const handleCopyWalletId = () => {
    if (!w.id) return;
    void navigator.clipboard.writeText(w.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const breakdownItems = [
    { label: "Total Deposits", value: w.deposit },
    { label: "Total Withdrawals", value: w.withdrawal },
    { label: "Total Bets", value: w.bet },
    { label: "Total Bet Wins", value: w.betWin },
    { label: "Bet Refunds", value: w.betRefund },
    { label: "Bonuses", value: w.bonus },
    { label: "Admin Credits", value: w.settlementAdd },
    { label: "Admin Debits", value: w.settlementSubtract },
  ];

  const createdAt = w.createdAt;
  const updatedAt = w.updatedAt;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 pb-3">
          <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Wallet Details
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-3.5 text-xs">
          <div className="space-y-4">
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                Wallet ID
              </span>
              {w.id ? (
                <div className="mt-1 flex min-w-0 items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-1 font-mono text-xs font-semibold text-foreground">
                    {w.id}
                  </code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={handleCopyWalletId}
                    className="shrink-0"
                    title="Copy Wallet ID"
                  >
                    {copied ? (
                      <IconCheck className="size-3.5 text-emerald-500" />
                    ) : (
                      <IconCopy className="size-3.5" />
                    )}
                  </Button>
                </div>
              ) : (
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  —
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Wallet Balance
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {formatRupees(user.balance)}
                </p>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Locked Balance
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {formatRupees(w.lockedBalance)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border/40 pt-3 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Wallet Status
                </span>
                <div className="mt-1">
                  <Badge
                    variant="outline"
                    className={
                      isWalletFrozen
                        ? "border-rose-500/30 bg-rose-500/10 text-[10px] text-rose-500"
                        : "border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-500"
                    }
                  >
                    {isWalletFrozen ? "Frozen" : "Active"}
                  </Badge>
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-muted-foreground uppercase">
                  Withdrawals
                </span>
                <div className="mt-1">
                  <Badge
                    variant="outline"
                    className={
                      isWithdrawalEnabled
                        ? "border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-500"
                        : "border-rose-500/30 bg-rose-500/10 text-[10px] text-rose-500"
                    }
                  >
                    {isWithdrawalEnabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border/40 pt-3 sm:grid-cols-4">
              {breakdownItems.map((item) => (
                <div key={item.label}>
                  <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
                    {item.label}
                  </span>
                  <p className="mt-1 font-mono text-xs font-bold text-foreground">
                    {formatRupees(item.value)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
            <Button
              type="button"
              size="sm"
              disabled={isWalletFrozen}
              onClick={onOpenAddFunds}
              className="h-8 cursor-pointer gap-1.5 border border-emerald-600 bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <IconPlus className="size-3.5" />
              <span>Add Funds</span>
            </Button>

            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isWalletFrozen}
              onClick={onOpenDeductFunds}
              className="h-8 cursor-pointer gap-1.5 border border-destructive/40 px-3 text-xs font-semibold"
            >
              <IconMinus className="size-3.5" />
              <span>Deduct Funds</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenWalletStatus}
              className={
                isWalletFrozen
                  ? "h-8 gap-1.5 border border-emerald-500/40 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-500"
                  : "h-8 gap-1.5 border border-rose-500/40 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
              }
            >
              {isWalletFrozen ? (
                <IconLockOpen className="size-3.5" />
              ) : (
                <IconLock className="size-3.5" />
              )}
              <span>
                {isWalletFrozen ? "Unfreeze Wallet" : "Freeze Wallet"}
              </span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenWithdrawalAccess}
              className={
                isWithdrawalEnabled
                  ? "h-8 gap-1.5 border border-rose-500/40 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                  : "h-8 gap-1.5 border border-emerald-500/40 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-500"
              }
            >
              <IconArrowUpRight className="size-3.5" />
              <span>
                {isWithdrawalEnabled
                  ? "Disable Withdrawals"
                  : "Enable Withdrawals"}
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="flex min-w-0 flex-col justify-between border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 pb-3">
          <CardTitle className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Timeline History
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-start gap-4 pt-3.5 text-xs">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
              <span className="flex items-center gap-1.5 font-semibold text-foreground">
                <IconCalendar className="size-3.5 shrink-0 text-muted-foreground" />
                Created At
              </span>
              <div className="text-right">
                {createdAt ? (
                  <>
                    <p className="font-mono font-semibold text-foreground">
                      {dateTimeFormatter.format(new Date(createdAt))}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDurationSince(createdAt)}
                    </p>
                  </>
                ) : (
                  <p className="font-mono text-muted-foreground">—</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
              <span className="flex items-center gap-1.5 font-semibold text-foreground">
                <IconClock className="size-3.5 shrink-0 text-muted-foreground" />
                Last Wallet Update
              </span>
              <div className="text-right">
                {updatedAt ? (
                  <>
                    <p className="font-mono font-semibold text-foreground">
                      {dateTimeFormatter.format(new Date(updatedAt))}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDurationSince(updatedAt)}
                    </p>
                  </>
                ) : (
                  <p className="font-mono text-muted-foreground">—</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-muted/40 p-2.5">
              <span className="font-semibold text-foreground">
                Total Wallet Age
              </span>
              <span className="font-mono font-bold text-primary">
                {createdAt ? formatWalletAge(createdAt) : "—"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

