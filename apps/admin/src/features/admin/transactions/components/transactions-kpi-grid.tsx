"use client";

import * as React from "react";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconCircleCheck,
  IconCircleX,
  IconClockHour4,
  IconDice,
  IconPigMoney,
  IconScale,
  IconTrophy,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import type { TransactionStats } from "@repo/transactions/types";
import { formatRupees } from "@repo/transactions/utils";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";

type StatBoxColor =
  "emerald" | "rose" | "sky" | "violet" | "amber" | "indigo" | "primary";

interface TransactionStatCompactCardProps {
  title: string;
  subtitle?: string;
  value: string | number;
  icon: TablerIcon;
  color?: StatBoxColor;
  isLoading?: boolean;
  className?: string;
}

const COLOR_MAP: Record<
  StatBoxColor,
  {
    cardBg: string;
    border: string;
    iconBg: string;
    iconColor: string;
    valueColor: string;
  }
> = {
  emerald: {
    cardBg: "bg-emerald-500/[0.04] dark:bg-emerald-500/[0.08]",
    border: "border-emerald-500/25 hover:border-emerald-500/40",
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    valueColor: "text-emerald-600 dark:text-emerald-400",
  },
  rose: {
    cardBg: "bg-rose-500/[0.04] dark:bg-rose-500/[0.08]",
    border: "border-rose-500/25 hover:border-rose-500/40",
    iconBg: "bg-rose-500/15 border-rose-500/30",
    iconColor: "text-rose-600 dark:text-rose-400",
    valueColor: "text-rose-600 dark:text-rose-400",
  },
  sky: {
    cardBg: "bg-sky-500/[0.04] dark:bg-sky-500/[0.08]",
    border: "border-sky-500/25 hover:border-sky-500/40",
    iconBg: "bg-sky-500/15 border-sky-500/30",
    iconColor: "text-sky-600 dark:text-sky-400",
    valueColor: "text-sky-600 dark:text-sky-400",
  },
  violet: {
    cardBg: "bg-violet-500/[0.04] dark:bg-violet-500/[0.08]",
    border: "border-violet-500/25 hover:border-violet-500/40",
    iconBg: "bg-violet-500/15 border-violet-500/30",
    iconColor: "text-violet-600 dark:text-violet-400",
    valueColor: "text-violet-600 dark:text-violet-400",
  },
  amber: {
    cardBg: "bg-amber-500/[0.04] dark:bg-amber-500/[0.08]",
    border: "border-amber-500/25 hover:border-amber-500/40",
    iconBg: "bg-amber-500/15 border-amber-500/30",
    iconColor: "text-amber-600 dark:text-amber-400",
    valueColor: "text-amber-600 dark:text-amber-400",
  },
  indigo: {
    cardBg: "bg-indigo-500/[0.04] dark:bg-indigo-500/[0.08]",
    border: "border-indigo-500/25 hover:border-indigo-500/40",
    iconBg: "bg-indigo-500/15 border-indigo-500/30",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    valueColor: "text-indigo-600 dark:text-indigo-400",
  },
  primary: {
    cardBg: "bg-primary/[0.04] dark:bg-primary/[0.08]",
    border: "border-primary/25 hover:border-primary/40",
    iconBg: "bg-primary/15 border-primary/30",
    iconColor: "text-primary",
    valueColor: "text-foreground",
  },
};

function TransactionStatCompactCard({
  title,
  subtitle,
  value,
  icon: Icon,
  color = "primary",
  isLoading = false,
  className,
}: TransactionStatCompactCardProps) {
  const styles = COLOR_MAP[color] || COLOR_MAP.primary;

  return (
    <div
      className={cn(
        "flex min-h-[82px] flex-col justify-between rounded-xl border p-3.5 shadow-2xs transition-all duration-200 hover:shadow-xs sm:min-h-[88px] sm:p-4",
        styles.cardBg,
        styles.border,
        className,
      )}
    >
      {/* First row: Title and optional subtitle */}
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span className="truncate text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:text-xs">
          {title}
        </span>
        {subtitle && (
          <span className="shrink-0 text-[10px] font-medium text-muted-foreground/75">
            {subtitle}
          </span>
        )}
      </div>

      {/* Second row: Icon on left, value on right */}
      <div className="mt-2.5 flex items-center justify-between gap-3">
        <div
          className={cn(
            "shrink-0 rounded-xl border p-1.5 sm:p-2",
            styles.iconBg,
          )}
        >
          <Icon className={cn("size-4 sm:size-[18px]", styles.iconColor)} />
        </div>
        <div
          className={cn(
            "truncate text-right font-mono text-base font-bold tracking-tight sm:text-lg lg:text-xl",
            styles.valueColor,
          )}
        >
          {isLoading ? (
            <Skeleton className="ml-auto h-6 w-20 rounded" />
          ) : (
            value
          )}
        </div>
      </div>
    </div>
  );
}

export interface TransactionsKpiGridProps {
  stats?: TransactionStats | null;
  isLoading?: boolean;
}

export function TransactionsKpiGrid({
  stats,
  isLoading = false,
}: TransactionsKpiGridProps) {
  const totalDeposit = stats?.totalDeposit ?? 0;
  const totalWithdrawal = stats?.totalWithdrawal ?? 0;
  const netMargin = stats?.netMargin ?? totalDeposit - totalWithdrawal;

  const betsInflow = stats?.betsInflow ?? 0;
  const betsPayout = stats?.betsPayout ?? 0;
  const netMovement = stats?.netMovement ?? betsInflow - betsPayout;

  const fmtCount = (n: number) => n.toLocaleString("en-IN");

  return (
    <div
      className={cn(
        "space-y-7 pb-4 transition-opacity sm:space-y-8",
        isLoading && "opacity-70",
      )}
    >
      {/* Group 1: Cashflow */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <h3 className="font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
            Cashflow
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:gap-5">
          <TransactionStatCompactCard
            title="Total Deposit"
            value={formatRupees(totalDeposit)}
            isLoading={isLoading}
            icon={IconArrowDownLeft}
            color="sky"
          />
          <TransactionStatCompactCard
            title="Total Withdrawal"
            value={formatRupees(totalWithdrawal)}
            isLoading={isLoading}
            icon={IconArrowUpRight}
            color="violet"
          />
          <TransactionStatCompactCard
            title="Net Margin"
            value={formatRupees(netMargin)}
            isLoading={isLoading}
            icon={IconScale}
            color={netMargin >= 0 ? "emerald" : "rose"}
          />
        </div>
      </section>

      {/* Group 2: Platform movements */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <h3 className="font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
            Platform movements
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:gap-5">
          <TransactionStatCompactCard
            title="Bets Inflow"
            value={formatRupees(betsInflow)}
            isLoading={isLoading}
            icon={IconDice}
            color="emerald"
          />
          <TransactionStatCompactCard
            title="Bets Payout"
            value={formatRupees(betsPayout)}
            isLoading={isLoading}
            icon={IconTrophy}
            color="rose"
          />
          <TransactionStatCompactCard
            title="Net Movement"
            value={formatRupees(netMovement)}
            isLoading={isLoading}
            icon={IconPigMoney}
            color={netMovement >= 0 ? "emerald" : "rose"}
          />
        </div>
      </section>

      {/* Group 3: Status */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <h3 className="font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
            Status
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:gap-5">
          <TransactionStatCompactCard
            title="Total Success"
            value={fmtCount(stats?.successCount ?? 0)}
            isLoading={isLoading}
            icon={IconCircleCheck}
            color="emerald"
          />
          <TransactionStatCompactCard
            title="Total Failed"
            value={fmtCount(stats?.failedCount ?? 0)}
            isLoading={isLoading}
            icon={IconCircleX}
            color="rose"
          />
          <TransactionStatCompactCard
            title="Total Pending"
            value={fmtCount(stats?.pendingCount ?? 0)}
            isLoading={isLoading}
            icon={IconClockHour4}
            color="amber"
          />
        </div>
      </section>
    </div>
  );
}
