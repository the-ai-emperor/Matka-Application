"use client";

import * as React from "react";
import { IconRefresh } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import type {
  ListTransactionsResult,
  TransactionStats,
} from "@repo/transactions/types";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import {
  DateRangePicker,
  getTodayDateRange,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import { getTransactionStatsAction } from "../actions/admin-transactions.actions";
import { TransactionsKpiGrid } from "./transactions-kpi-grid";
import { TransactionsView } from "./transactions-view";

export interface TransactionsMainOverviewProps {
  initialList: ListTransactionsResult | null;
  initialStats: TransactionStats | null;
}

export function TransactionsMainOverview({
  initialList,
  initialStats,
}: TransactionsMainOverviewProps) {
  const [activeTab, setActiveTab] = React.useState<"overview" | "list">("list");
  const [dateRange, setDateRange] =
    React.useState<DateRange>(getTodayDateRange);
  const [stats, setStats] = React.useState<TransactionStats | null>(
    initialStats,
  );
  const [refreshSignal, setRefreshSignal] = React.useState(0);

  const { executeAsync: executeStats, isExecuting: isStatsLoading } = useAction(
    getTransactionStatsAction,
  );

  const loadStats = React.useCallback(async () => {
    const res = await executeStats({
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
    });
    if (res?.data) {
      setStats(res.data);
    }
  }, [executeStats, dateRange.from, dateRange.to]);

  const initialKeyRef = React.useRef<string | null>(
    initialStats
      ? JSON.stringify({
          from: dateRange.from ?? null,
          to: dateRange.to ?? null,
        })
      : null,
  );

  React.useEffect(() => {
    const key = JSON.stringify({
      from: dateRange.from ?? null,
      to: dateRange.to ?? null,
    });
    if (initialKeyRef.current === key) {
      return;
    }
    initialKeyRef.current = key;
    void loadStats();
  }, [dateRange.from, dateRange.to, loadStats]);

  const handleRefresh = () => {
    if (activeTab === "overview") {
      void loadStats();
    } else {
      setRefreshSignal((prev) => prev + 1);
      void loadStats();
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Controls Bar matching AdminPageScaffold */}
      <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border/60 bg-muted/70 p-1">
            <Button
              type="button"
              variant={activeTab === "overview" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("overview")}
              className={cn(
                "h-8 cursor-pointer rounded-md border px-3.5 text-xs font-semibold transition-all select-none",
                activeTab === "overview"
                  ? "border-primary bg-primary font-bold text-primary-foreground shadow-xs hover:bg-primary/90"
                  : "border-border/60 bg-transparent text-muted-foreground hover:border-border hover:bg-background/50 hover:text-foreground",
              )}
            >
              Overview
            </Button>
            <Button
              type="button"
              variant={activeTab === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("list")}
              className={cn(
                "h-8 cursor-pointer rounded-md border px-3.5 text-xs font-semibold transition-all select-none",
                activeTab === "list"
                  ? "border-primary bg-primary font-bold text-primary-foreground shadow-xs hover:bg-primary/90"
                  : "border-border/60 bg-transparent text-muted-foreground hover:border-border hover:bg-background/50 hover:text-foreground",
              )}
            >
              Transactions
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isStatsLoading}
            className="h-8 shrink-0 cursor-pointer gap-1.5 border border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
            title={
              activeTab === "overview"
                ? "Refresh Overview"
                : "Refresh Transactions"
            }
          >
            <IconRefresh
              className={cn(
                "size-3.5",
                isStatsLoading && "animate-spin text-primary",
              )}
            />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {activeTab === "overview" ? (
        <div className="space-y-4">
          <TransactionsKpiGrid
            stats={stats}
            isLoading={isStatsLoading}
          />
        </div>
      ) : (
        <TransactionsView
          mode="all"
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          initialData={initialList}
          refreshSignal={refreshSignal}
        />
      )}
    </div>
  );
}
