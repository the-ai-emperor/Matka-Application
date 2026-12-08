"use client";

import { IconCheck, IconClock, IconX } from "@tabler/icons-react";
import type {
  TransactionKind,
  TransactionStatus,
} from "@repo/transactions/types";
import { getTransactionKindLabel } from "@repo/transactions/utils";
import { cn } from "@repo/ui/lib/utils";

const KIND_STYLES: Record<TransactionKind, string> = {
  deposit: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  withdrawal: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  bet: "border-primary/30 bg-primary/10 text-primary",
  bet_win: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  bet_refund: "border-sky-500/30 bg-sky-500/10 text-sky-500",
  settlement_add: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  settlement_subtract: "border-rose-500/30 bg-rose-500/10 text-rose-500",
  bonus: "border-purple-500/30 bg-purple-500/10 text-purple-500",
};

export function TransactionKindBadge({ kind }: { kind: TransactionKind }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        KIND_STYLES[kind] ?? "border-border bg-muted text-muted-foreground",
      )}
    >
      {getTransactionKindLabel(kind)}
    </span>
  );
}

const STATUS_META: Record<
  TransactionStatus,
  {
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  pending: {
    label: "Pending",
    Icon: IconClock,
    className: "border-amber-500/30 bg-amber-500/10 text-amber-500",
  },
  success: {
    label: "Success",
    Icon: IconCheck,
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  },
  failed: {
    label: "Failed",
    Icon: IconX,
    className: "border-rose-500/30 bg-rose-500/10 text-rose-500",
  },
};

export function TransactionStatusBadge({
  status,
}: {
  status: TransactionStatus;
}) {
  const meta = STATUS_META[status] ?? {
    label: status,
    Icon: IconClock,
    className: "border-border bg-muted text-muted-foreground",
  };
  const Icon = meta.Icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap capitalize",
        meta.className,
      )}
    >
      <Icon className="size-3 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}
