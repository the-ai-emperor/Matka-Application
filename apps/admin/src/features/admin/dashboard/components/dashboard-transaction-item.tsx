"use client";

import * as React from "react";
import Link from "next/link";
import { IconCheck, IconExternalLink, IconX } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { Transaction } from "@repo/transactions/types";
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

export interface DashboardTransactionItemProps {
  tx: Transaction;
  onApprove?: (tx: Transaction) => void;
  onDecline?: (tx: Transaction) => void;
  isUpdating?: boolean;
}

export function DashboardTransactionItem({
  tx,
  onApprove,
  onDecline,
  isUpdating = false,
}: DashboardTransactionItemProps) {
  const userName = tx.user?.name || "Player";
  const isDeposit = tx.kind === "deposit";
  const isPending = tx.status === "pending";

  return (
    <div className="flex items-center justify-between gap-2 p-2.5 text-xs transition-colors hover:bg-muted/30 sm:px-3">
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={`/user/detail?id=${encodeURIComponent(tx.authId)}`}
            className="max-w-[120px] truncate font-bold text-foreground hover:text-primary hover:underline sm:max-w-[160px]"
            title={userName}
          >
            {userName}
          </Link>
          <PhoneLink phone={tx.user?.phone} />
        </div>
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <span>{dateTimeFormatter.format(new Date(tx.createdAt))}</span>
          <Link
            href={`/transactions/detail?id=${encodeURIComponent(tx.id)}`}
            className="inline-flex items-center gap-0.5 font-mono text-primary hover:underline"
            title="View transaction details"
          >
            <span>#{tx.id.slice(0, 6)}</span>
            <IconExternalLink className="size-2.5" />
          </Link>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={cn(
            "font-mono text-xs font-bold sm:text-sm",
            isDeposit
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-rose-600 dark:text-rose-400",
          )}
        >
          {isDeposit ? "+" : "-"}
          {formatRupees(tx.amount)}
        </span>

        {isPending ? (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="xs"
              variant="outline"
              disabled={isUpdating}
              onClick={() => onApprove?.(tx)}
              className="h-6 cursor-pointer gap-1 border border-emerald-500/30 px-1.5 text-[11px] font-bold text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
              title="Approve request"
            >
              <IconCheck className="size-3 text-emerald-600 dark:text-emerald-400" />
              <span>Approve</span>
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              disabled={isUpdating}
              onClick={() => onDecline?.(tx)}
              className="h-6 cursor-pointer gap-1 border border-rose-500/30 px-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
              title="Decline request"
            >
              <IconX className="size-3 text-rose-600 dark:text-rose-400" />
              <span>Decline</span>
            </Button>
          </div>
        ) : tx.status === "success" ? (
          <Badge
            variant="outline"
            className="gap-1 border-emerald-500/25 bg-emerald-500/10 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400"
          >
            <IconCheck className="size-2.5" />
            <span>Success</span>
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="gap-1 border-rose-500/25 bg-rose-500/10 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400"
          >
            <IconX className="size-2.5" />
            <span>Failed</span>
          </Badge>
        )}
      </div>
    </div>
  );
}
