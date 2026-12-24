"use client";

import * as React from "react";
import Link from "next/link";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface DashboardRecentBidItemProps {
  bet: MarketBetWithDetails;
  onEdit: (bet: MarketBetWithDetails) => void;
  onDelete: (bet: MarketBetWithDetails) => void;
  isDeleting?: boolean;
}

export function DashboardRecentBidItem({
  bet: b,
  onEdit,
  onDelete,
  isDeleting = false,
}: DashboardRecentBidItemProps) {
  const isSessionOpen = b.session?.toLowerCase() === "open";

  return (
    <div className="space-y-2 p-3 text-xs transition-colors hover:bg-muted/20 sm:p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Link
              href={`/user/detail?id=${encodeURIComponent(b.authId)}`}
              className="max-w-[140px] truncate text-xs font-bold text-foreground hover:text-primary hover:underline sm:max-w-[180px] sm:text-sm"
              title={b.user?.name || "Player"}
            >
              {b.user?.name || "Player"}
            </Link>
            <PhoneLink phone={b.user?.phone} />
          </div>
          <span className="text-[10px] whitespace-nowrap text-muted-foreground sm:text-[11px]">
            {dateTimeFormatter.format(new Date(b.createdAt))}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-1.5 text-right sm:gap-2">
            <span className="font-mono text-xs font-bold text-foreground sm:text-sm">
              {formatRupees(b.amount)}
            </span>
          </div>

          <div className="ml-1 flex items-center gap-0.5">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => onEdit(b)}
              className="size-7 cursor-pointer text-muted-foreground hover:bg-primary/10 hover:text-primary"
              title="Edit bet"
              aria-label="Edit bet"
            >
              <IconEdit className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={isDeleting}
              onClick={() => onDelete(b)}
              className="size-7 cursor-pointer text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              title="Delete bet"
              aria-label="Delete bet"
            >
              <IconTrash className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
        <span className="font-semibold text-foreground">
          {b.market?.name || "Market"}
        </span>
        <span className="text-muted-foreground">|</span>
        <span className="rounded-md border border-border px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase sm:text-[10px]">
          {b.gameName}
        </span>
        <span className="text-muted-foreground">|</span>

        {b.session ? (
          <>
            <span
              className={cn(
                "rounded-md border px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase sm:text-[10px]",
                isSessionOpen
                  ? "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400"
                  : "border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400",
              )}
            >
              {b.session}
            </span>
            <span className="text-muted-foreground">|</span>
          </>
        ) : null}

        <div className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/60 px-2 py-0.5 font-mono dark:bg-muted/40">
          <span className="font-sans text-[10px] font-medium text-muted-foreground uppercase">
            Digit:
          </span>
          <span className="font-bold text-foreground">
            {b.secondaryOption
              ? `${b.primaryOption} × ${b.secondaryOption}`
              : b.primaryOption}
          </span>
        </div>
        <span className="text-muted-foreground">|</span>

        <Badge
          variant="outline"
          className={cn(
            "px-1.5 py-0.5 text-[9px] font-bold uppercase sm:text-[10px]",
            b.winStatus === "win"
              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : b.winStatus === "lost"
                ? "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                : "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
          )}
        >
          {b.winStatus}
        </Badge>
      </div>
    </div>
  );
}
