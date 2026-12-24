"use client";

import * as React from "react";
import { IconAlertCircle } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  getTodayDateRange,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import type { Transaction } from "@repo/transactions/types";
import { updateTransactionStatusAction } from "@/features/admin/transactions/actions/admin-transactions.actions";
import { TransactionStatusModal } from "@/features/admin/transactions/components/transaction-modals";
import { getAdminDashboardDataAction } from "../actions/admin-dashboard.actions";
import type { AdminDashboardData } from "../types";
import { DashboardBidsAndPendingResults } from "./dashboard-bids-and-pending-results";
import { DashboardTopBar } from "./dashboard-top-bar";
import { DashboardTransactionsOverview } from "./dashboard-transactions-overview";
import { FundsOverviewSection } from "./funds-overview-section";
import { MarketOverviewSection } from "./market-overview-section";
import { PlatformOverviewSection } from "./platform-overview-section";

export interface AdminDashboardViewProps {
  initialData?: AdminDashboardData | null;
}

export function AdminDashboardView({
  initialData = null,
}: AdminDashboardViewProps) {
  const [dateRange, setDateRange] =
    React.useState<DateRange>(getTodayDateRange);
  const [dashboard, setDashboard] = React.useState<AdminDashboardData | null>(
    initialData,
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [statusTarget, setStatusTarget] = React.useState<{
    tx: Transaction;
    status: "success" | "failed";
  } | null>(null);

  const { executeAsync: execFetchDashboard, isExecuting: isLoading } =
    useAction(getAdminDashboardDataAction);
  const { executeAsync: execUpdateTxStatus, isExecuting: isTxUpdating } =
    useAction(updateTransactionStatusAction);

  const loadDashboard = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await execFetchDashboard({
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
    });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      setDashboard(res.data);
    }
  }, [dateRange.from, dateRange.to, execFetchDashboard]);

  const initialKeyRef = React.useRef<string | null>(
    initialData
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
      initialKeyRef.current = null;
      return;
    }

    let active = true;
    void execFetchDashboard({
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
    }).then((res) => {
      if (!active) return;
      if (res?.serverError?.message) {
        setErrorMsg(res.serverError.message);
        return;
      }
      if (res?.data) {
        setErrorMsg(null);
        setDashboard(res.data);
      }
    });

    return () => {
      active = false;
    };
  }, [dateRange.from, dateRange.to, execFetchDashboard]);

  const handleConfirmTxStatus = async (
    id: string,
    status: "success" | "failed",
    note?: string,
  ) => {
    const res = await execUpdateTxStatus({ id, status, note });
    if (res?.serverError?.message) {
      throw new Error(res.serverError.message);
    }
    await loadDashboard();
  };

  const txStats = dashboard?.txStats;
  const betStats = dashboard?.betStats;
  const recentDeposits = dashboard?.recentDeposits ?? [];
  const recentWithdrawals = dashboard?.recentWithdrawals ?? [];
  const recentBets = dashboard?.recentBets ?? [];
  const pendingMarkets = dashboard?.pendingMarkets ?? [];

  return (
    <div className="space-y-6 pb-8">
      <DashboardTopBar
        activeVerifiedUsers={dashboard?.userSummary.activeVerifiedUsers}
        todaySignups={dashboard?.userSummary.todaySignups}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onRefresh={() => void loadDashboard()}
        isRefreshing={isLoading}
      />

      {errorMsg ? (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      <FundsOverviewSection
        totalDeposit={txStats?.totalDeposit ?? 0}
        totalWithdrawal={txStats?.totalWithdrawal ?? 0}
        pendingWithdrawal={txStats?.pendingWithdrawal ?? 0}
        isLoading={isLoading}
      />

      <MarketOverviewSection
        title="Market Overview"
        stats={betStats}
        isLoading={isLoading}
      />

      <PlatformOverviewSection
        betLoss={betStats?.lossStake ?? 0}
        settlementDeduct={txStats?.settlementSubtract ?? 0}
        bonuses={txStats?.bonusGiven ?? 0}
        betWinPayout={txStats?.betsPayout ?? 0}
        isLoading={isLoading}
      />

      <DashboardTransactionsOverview
        deposits={recentDeposits}
        withdrawals={recentWithdrawals}
        isLoading={isLoading}
        onApprove={(tx) => setStatusTarget({ tx, status: "success" })}
        onDecline={(tx) => setStatusTarget({ tx, status: "failed" })}
      />

      <DashboardBidsAndPendingResults
        recentBets={recentBets}
        pendingMarkets={pendingMarkets}
        selectedDate={dashboard?.selectedDate}
        isBetsLoading={isLoading}
        isMarketsLoading={isLoading}
        onBetMutated={() => void loadDashboard()}
      />

      <TransactionStatusModal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        transaction={statusTarget?.tx ?? null}
        targetStatus={statusTarget?.status ?? "success"}
        onConfirm={handleConfirmTxStatus}
        isPending={isTxUpdating}
      />
    </div>
  );
}
