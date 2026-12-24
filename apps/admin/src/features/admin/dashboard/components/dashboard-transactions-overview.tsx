"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowDownLeft,
  IconArrowRight,
  IconArrowUpRight,
} from "@tabler/icons-react";
import type { Transaction } from "@repo/transactions/types";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { DashboardTransactionItem } from "./dashboard-transaction-item";

function TransactionRowsSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-3 px-3 py-2.5"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-32 rounded" />
            <Skeleton className="h-3 w-44 rounded" />
          </div>
          <Skeleton className="h-5 w-16 shrink-0 rounded" />
        </div>
      ))}
    </>
  );
}

export interface DashboardTransactionsOverviewProps {
  deposits: Transaction[];
  withdrawals: Transaction[];
  isLoading?: boolean;
  onApprove: (tx: Transaction) => void;
  onDecline: (tx: Transaction) => void;
}

export function DashboardTransactionsOverview({
  deposits,
  withdrawals,
  isLoading = false,
  onApprove,
  onDecline,
}: DashboardTransactionsOverviewProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <h2 className="font-heading text-xs font-bold tracking-wider text-foreground uppercase sm:text-sm">
          Transactions Overview
        </h2>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/transactions" />}
          className="h-7 gap-1 text-xs font-semibold text-primary hover:text-primary"
        >
          <span>All Transactions</span>
          <IconArrowRight className="size-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <Card className="flex h-[480px] flex-col border-border/70 shadow-2xs">
          <CardHeader className="flex shrink-0 flex-row items-center justify-between border-b border-border/60 px-3.5 py-2.5">
            <CardTitle className="flex items-center gap-1.5 font-heading text-xs font-bold text-foreground sm:text-sm">
              <div className="rounded-md border border-emerald-500/20 bg-emerald-500/10 p-1 text-emerald-600 dark:text-emerald-400">
                <IconArrowDownLeft className="size-3.5" />
              </div>
              <span>Recent Deposits</span>
              <span className="text-[11px] font-normal text-muted-foreground">
                ({deposits.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto p-0">
            {isLoading ? (
              <TransactionRowsSkeleton />
            ) : deposits.length === 0 ? (
              <div className="flex h-full items-center justify-center p-8 text-center text-xs text-muted-foreground">
                No deposit transactions recorded for this period.
              </div>
            ) : (
              deposits.map((tx) => (
                <DashboardTransactionItem
                  key={tx.id}
                  tx={tx}
                  onApprove={onApprove}
                  onDecline={onDecline}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card className="flex h-[480px] flex-col border-border/70 shadow-2xs">
          <CardHeader className="flex shrink-0 flex-row items-center justify-between border-b border-border/60 px-3.5 py-2.5">
            <CardTitle className="flex items-center gap-1.5 font-heading text-xs font-bold text-foreground sm:text-sm">
              <div className="rounded-md border border-rose-500/20 bg-rose-500/10 p-1 text-rose-600 dark:text-rose-400">
                <IconArrowUpRight className="size-3.5" />
              </div>
              <span>Recent Withdrawals</span>
              <span className="text-[11px] font-normal text-muted-foreground">
                ({withdrawals.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto p-0">
            {isLoading ? (
              <TransactionRowsSkeleton />
            ) : withdrawals.length === 0 ? (
              <div className="flex h-full items-center justify-center p-8 text-center text-xs text-muted-foreground">
                No withdrawal requests recorded for this period.
              </div>
            ) : (
              withdrawals.map((tx) => (
                <DashboardTransactionItem
                  key={tx.id}
                  tx={tx}
                  onApprove={onApprove}
                  onDecline={onDecline}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
