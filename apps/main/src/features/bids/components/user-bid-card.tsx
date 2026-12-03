"use client";

import { IconClock, IconRefresh, IconTrophy, IconX } from "@tabler/icons-react";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { cn } from "@repo/ui/lib/utils";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface UserBidCardProps {
  bet: MarketBetWithDetails;
}

export function UserBidCard({ bet }: UserBidCardProps) {
  const stake = formatRupees(bet.amount);
  const payout = formatRupees(bet.potentialPayout);
  const winAmount = bet.winAmount > 0 ? formatRupees(bet.winAmount) : null;
  const marketName = bet.market?.name || bet.gameName;

  const optionLabel = bet.secondaryOption
    ? `${bet.primaryOption} × ${bet.secondaryOption}`
    : bet.primaryOption;

  return (
    <div className="space-y-2 rounded-xl border border-border/70 bg-card p-2.5 shadow-2xs transition-all sm:p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-xs leading-tight font-bold text-foreground sm:text-sm">
            {marketName}
          </h3>
          <p className="text-[10px] font-medium text-muted-foreground">
            {dateTimeFormatter.format(new Date(bet.updatedAt || bet.createdAt))}
          </p>
        </div>

        {bet.winStatus === "pending" && (
          <Badge
            variant="outline"
            className="shrink-0 gap-1 border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-500"
          >
            <IconClock className="size-3" />
            <span>Pending</span>
          </Badge>
        )}
        {bet.winStatus === "win" && (
          <Badge
            variant="outline"
            className="shrink-0 gap-1 border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-400"
          >
            <IconTrophy className="size-3" />
            <span>Won {winAmount}</span>
          </Badge>
        )}
        {bet.winStatus === "lost" && (
          <Badge
            variant="outline"
            className="shrink-0 gap-1 border-destructive/30 bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive"
          >
            <IconX className="size-3" />
            <span>Lost</span>
          </Badge>
        )}
        {(bet.winStatus === "refunded" || bet.winStatus === "cancelled") && (
          <Badge
            variant="outline"
            className="shrink-0 gap-1 border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
          >
            <IconRefresh className="size-3" />
            <span>Refunded</span>
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 p-1.5 px-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-xs font-bold text-foreground sm:text-sm">
            {bet.gameName}
          </span>
          {bet.session && (
            <span
              className={cn(
                "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase",
                bet.session === "open"
                  ? "border border-blue-500/20 bg-blue-500/10 text-blue-500"
                  : "border border-purple-500/20 bg-purple-500/10 text-purple-400",
              )}
            >
              {bet.session}
            </span>
          )}
        </div>

        <div className="shrink-0 rounded-md bg-foreground px-2.5 py-0.5 font-mono text-xs font-black tracking-wider text-background shadow-2xs sm:text-sm">
          {optionLabel}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-xs">
        <div className="flex items-center justify-between rounded-lg border border-border/40 bg-muted/20 px-2 py-1">
          <span className="text-[11px] font-medium text-muted-foreground">
            Stake
          </span>
          <span className="text-xs font-black text-foreground sm:text-sm">
            {stake}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border/40 bg-muted/20 px-2 py-1">
          <span className="text-[11px] font-medium text-muted-foreground">
            {bet.winStatus === "win" ? "Win Amount" : "Win Payout"}
          </span>
          <span
            className={cn(
              "text-xs font-black sm:text-sm",
              bet.winStatus === "win" ? "text-emerald-400" : "text-foreground",
            )}
          >
            {bet.winStatus === "win" && winAmount ? winAmount : payout}
          </span>
        </div>
      </div>
    </div>
  );
}

