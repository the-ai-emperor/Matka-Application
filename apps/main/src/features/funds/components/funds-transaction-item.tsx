"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconCheck,
  IconClock,
  IconDice5,
  IconExternalLink,
  IconMinus,
  IconPlus,
  IconReceipt2,
  IconRotateClockwise2,
  IconSparkles,
  IconTrophy,
  IconX,
} from "@tabler/icons-react";
import type { Transaction, TransactionStatus } from "@repo/transactions/types";
import { formatRupees, isCreditTransaction } from "@repo/transactions/utils";
import { cn } from "@repo/ui/lib/utils";

interface TypeMeta {
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
}

function getTypeMeta(tx: Transaction): TypeMeta {
  switch (tx.kind) {
    case "deposit":
      return {
        title: "Deposit",
        Icon: IconArrowDownLeft,
        iconBg: "bg-emerald-500/10",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      };
    case "withdrawal":
      return {
        title: "Withdrawal",
        Icon: IconArrowUpRight,
        iconBg: "bg-amber-500/10",
        iconColor: "text-amber-600 dark:text-amber-400",
      };
    case "bonus":
      return {
        title: "Bonus Reward",
        Icon: IconSparkles,
        iconBg: "bg-purple-500/10",
        iconColor: "text-purple-600 dark:text-purple-400",
      };
    case "bet":
      return {
        title: "Bet Placed",
        Icon: IconDice5,
        iconBg: "bg-primary/10",
        iconColor: "text-primary",
      };
    case "bet_win":
      return {
        title: "Bet Win",
        Icon: IconTrophy,
        iconBg: "bg-emerald-500/10",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      };
    case "bet_refund":
      return {
        title: "Bet Refund",
        Icon: IconRotateClockwise2,
        iconBg: "bg-blue-500/10",
        iconColor: "text-blue-600 dark:text-blue-400",
      };
    case "settlement_add":
      return {
        title: "Admin Credit",
        Icon: IconPlus,
        iconBg: "bg-emerald-500/10",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      };
    case "settlement_subtract":
      return {
        title: "Admin Debit",
        Icon: IconMinus,
        iconBg: "bg-rose-500/10",
        iconColor: "text-rose-600 dark:text-rose-400",
      };
    default:
      return {
        title: "Transaction",
        Icon: IconReceipt2,
        iconBg: "bg-muted",
        iconColor: "text-muted-foreground",
      };
  }
}

const STATUS_CONFIG: Record<
  TransactionStatus,
  {
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  success: {
    label: "Completed",
    Icon: IconCheck,
    className:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  pending: {
    label: "Pending",
    Icon: IconClock,
    className:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 animate-pulse",
  },
  failed: {
    label: "Failed",
    Icon: IconX,
    className:
      "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
};

function formatFullDateTime(dateStr: string): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export interface FundsTransactionItemProps {
  tx: Transaction;
  isCopied?: boolean;
  onCopy?: (id: string) => void;
}

export function FundsTransactionItem({
  tx,
  isCopied,
  onCopy,
}: FundsTransactionItemProps) {
  const router = useRouter();
  const isCredit = isCreditTransaction(tx.kind);
  const isResumableAutoDeposit =
    tx.kind === "deposit" && tx.status === "pending" && tx.isAutomatic;
  const { title, Icon, iconBg, iconColor } = getTypeMeta(tx);
  const statusInfo = STATUS_CONFIG[tx.status] ?? {
    label: tx.status,
    Icon: IconCheck,
    className: "bg-muted text-muted-foreground border-border",
  };
  const StatusIcon = statusInfo.Icon;

  const handleCardClick = () => {
    if (isResumableAutoDeposit) {
      router.push(
        `/payments?id=${encodeURIComponent(tx.id)}&amount=${Math.round(tx.amount)}`,
      );
      return;
    }
    onCopy?.(tx.id);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleCardClick();
          }
        }}
        title={
          isResumableAutoDeposit
            ? "Tap to complete payment"
            : "Click to copy Transaction ID"
        }
        className="group flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-border/60 bg-card p-2.5 shadow-xs transition-all hover:border-border/90 hover:bg-muted/20 sm:p-3"
      >
        {/* Left: Type + note + timestamp */}
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <div
            className={cn(
              "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-9",
              iconBg,
              iconColor,
            )}
          >
            <Icon className="size-4 sm:size-4.5" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-xs font-semibold tracking-tight text-foreground sm:text-sm">
              {title}
            </p>
            {tx.note && (
              <p className="text-[11px] leading-relaxed font-medium break-words whitespace-normal text-muted-foreground/90">
                {tx.note}
              </p>
            )}
            <p className="text-[11px] break-words whitespace-normal text-muted-foreground">
              {isResumableAutoDeposit ? (
                <span className="inline-flex items-center gap-1 font-medium text-primary">
                  <span>Tap to complete payment</span>
                  <IconExternalLink className="size-3" />
                </span>
              ) : isCopied ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-500">
                  <IconCheck className="size-3" />
                  <span>ID copied to clipboard</span>
                </span>
              ) : (
                formatFullDateTime(tx.createdAt)
              )}
            </p>
          </div>
        </div>

        {/* Right: Amount + Status Chip */}
        <div className="flex shrink-0 flex-col items-end gap-1 self-start text-right">
          <span
            className={cn(
              "font-mono text-xs font-bold tracking-tight whitespace-nowrap sm:text-sm",
              isCredit
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-foreground",
            )}
          >
            {isCredit ? "+" : "-"}
            {formatRupees(tx.amount)}
          </span>

          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap capitalize",
              statusInfo.className,
            )}
          >
            <StatusIcon className="size-2.5" />
            <span>{statusInfo.label}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
