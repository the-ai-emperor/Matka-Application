"use client";

import * as React from "react";
import Link from "next/link";
import { IconEdit, IconExternalLink } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { PreviewEvaluatedBet } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface DeclareResultCardsMobileProps {
  items: PreviewEvaluatedBet[];
  onEdit: (bet: PreviewEvaluatedBet) => void;
}

export function DeclareResultCardsMobile({
  items,
  onEdit,
}: DeclareResultCardsMobileProps) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-2.5 sm:hidden">
      {items.map((bet) => {
        const isWin = bet.simulatedStatus === "win";
        const isLost = bet.simulatedStatus === "lost";
        const stCl = isWin
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
          : isLost
            ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
            : "border-amber-500/30 bg-amber-500/10 text-amber-500";
        const opt = bet.secondaryOption
          ? `${bet.primaryOption} × ${bet.secondaryOption}`
          : bet.primaryOption;
        const d = new Date(bet.createdAt);

        return (
          <div
            key={bet.id}
            className="space-y-2 rounded-xl border border-border/80 bg-card p-3 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                <Link
                  href={`/user/detail?id=${encodeURIComponent(bet.authId)}`}
                  className="inline-flex items-center gap-1 truncate text-xs font-bold text-primary hover:underline"
                >
                  <span className="truncate">{bet.userName || "Player"}</span>
                  <IconExternalLink className="size-3 shrink-0 opacity-60" />
                </Link>
                <PhoneLink
                  phone={bet.userPhone}
                  textClassName="text-[11px] text-muted-foreground"
                />
              </div>
              <Badge
                variant="outline"
                className={`shrink-0 text-[10px] font-bold ${stCl}`}
              >
                {isWin ? "Win" : isLost ? "Lost" : "Pending"}
              </Badge>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-muted/40 p-2 text-xs">
              <div className="space-y-0.5">
                <span className="block font-bold text-foreground">
                  {bet.gameName}
                </span>
                {bet.session && (
                  <span className="block font-mono text-[10px] text-muted-foreground uppercase">
                    {bet.session} Session
                  </span>
                )}
              </div>
              <span className="rounded border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                {opt}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between rounded bg-muted/20 p-1.5">
                <span className="text-[11px] text-muted-foreground">Stake</span>
                <span className="font-mono font-bold text-foreground">
                  {formatRupees(bet.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded bg-muted/20 p-1.5">
                <span className="text-[11px] text-muted-foreground">
                  Win / Payout
                </span>
                <span
                  className={`font-mono font-bold ${
                    isWin ? "font-black text-emerald-500" : "text-purple-400"
                  }`}
                >
                  {formatRupees(bet.potentialPayout)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/50 pt-1 text-[11px]">
              <div className="flex items-center gap-1.5 font-mono text-muted-foreground">
                <span>#{bet.id.slice(0, 8)}</span>
                <span>•</span>
                <span>
                  {Number.isNaN(d.getTime())
                    ? bet.createdAt
                    : dateTimeFormatter.format(d)}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onEdit(bet)}
                className="h-7 cursor-pointer gap-1 px-2.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <IconEdit className="size-3" />
                <span>Edit Bid</span>
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
