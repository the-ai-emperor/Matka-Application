"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { IconAlertCircle } from "@tabler/icons-react";
import {
  adminApiRequest,
  getCachedAdminApiResponse,
  toAdminActionOutcome,
  useApiAction as useAction,
} from "@/lib/api-client";
import {
  getTodayDateRange,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import type { Transaction } from "@repo/transactions/types";
import { updateTransactionStatusAction } from "@/features/admin/transactions/actions/admin-transactions.actions";
import type { AdminDashboardData } from "../types";
import { DashboardBidsAndPendingResults } from "./dashboard-bids-and-pending-results";
import { DashboardTopBar } from "./dashboard-top-bar";
import { DashboardTransactionsOverview } from "./dashboard-transactions-overview";
import { FundsOverviewSection } from "./funds-overview-section";
import { MarketOverviewSection } from "./market-overview-section";
import { PlatformOverviewSection } from "./platform-overview-section";

const TransactionStatusModal = dynamic(
  () =>
    import("@/features/admin/transactions/components/transaction-modals").then(
      (mod) => mod.TransactionStatusModal,
    ),
  { ssr: false },
);

export interface AdminDashboardViewProps {
  initialData?: AdminDashboardData | null;
}

export function AdminDashboardView({
  initialData = null,
}: AdminDashboardViewProps) {
  const [dateRange, setDateRange] =
    React.useState<DateRange>(getTodayDateRange);
  const [dashboard, setDashboard] = React.useState<AdminDashboardData | null>(
    () => {
      if (initialData) return initialData;
      return (
        getCachedAdminApiResponse<AdminDashboardData>(
          "/api/v1/admin/dashboard",
          { dateFrom: dateRange.from, dateTo: dateRange.to },
        ) ?? null
      );
    },
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [statusTarget, setStatusTarget] = React.useState<{
    tx: Transaction;
    status: "success" | "failed";
  } | null>(null);
  const reqIdRef = React.useRef(0);

  const { executeAsync: execUpdateTxStatus, isExecuting: isTxUpdating } =
    useAction(updateTransactionStatusAction);

  const loadDashboard = React.useCallback(
    async (force = true) => {
      const reqId = ++reqIdRef.current;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await toAdminActionOutcome(() =>
          adminApiRequest<AdminDashboardData>("/api/v1/admin/dashboard", {
            method: "POST",
            body: { dateFrom: dateRange.from, dateTo: dateRange.to },
            skipCache: force,
          }),
        );
        if (reqIdRef.current !== reqId) return;
        if (res.serverError?.message) {
          setErrorMsg(res.serverError.message);
          return;
        }
        if (res.data) {
          setDashboard(res.data);
        }
      } finally {
        if (reqIdRef.current === reqId) {
          setIsLoading(false);
        }
      }
    },
    [dateRange.from, dateRange.to],
  );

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

    const body = { dateFrom: dateRange.from, dateTo: dateRange.to };
    const reqId = ++reqIdRef.current;
    let active = true;
    void adminApiRequest<AdminDashboardData>("/api/v1/admin/dashboard", {
      method: "POST",
      body,
    })
      .then((data) => {
        if (!active || reqIdRef.current !== reqId) return;
        setErrorMsg(null);
        setDashboard(data);
      })
      .catch((err) => {
        if (!active || reqIdRef.current !== reqId) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to load dashboard.",
        );
      });

    return () => {
      active = false;
    };
  }, [dateRange.from, dateRange.to]);

  const handleConfirmTxStatus = async (
    id: string,
    status: "success" | "failed",
    note?: string,
  ) => {
    const res = await execUpdateTxStatus({ id, status, note });
    if (res?.serverError?.message) {
      throw new Error(res.serverError.message);
    }
    await loadDashboard(true);
  };

  const isInitialLoading = dashboard === null && !errorMsg;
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
        onRefresh={() => void loadDashboard(true)}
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
        isLoading={isInitialLoading}
      />

      <MarketOverviewSection
        title="Market Overview"
        stats={betStats}
        isLoading={isInitialLoading}
      />

      <PlatformOverviewSection
        betLoss={betStats?.lossStake ?? 0}
        settlementDeduct={txStats?.settlementSubtract ?? 0}
        bonuses={txStats?.bonusGiven ?? 0}
        betWinPayout={txStats?.betsPayout ?? 0}
        isLoading={isInitialLoading}
      />

      <DashboardTransactionsOverview
        deposits={recentDeposits}
        withdrawals={recentWithdrawals}
        isLoading={isInitialLoading}
        onApprove={(tx) => setStatusTarget({ tx, status: "success" })}
        onDecline={(tx) => setStatusTarget({ tx, status: "failed" })}
      />

      <DashboardBidsAndPendingResults
        recentBets={recentBets}
        pendingMarkets={pendingMarkets}
        selectedDate={dashboard?.selectedDate}
        isBetsLoading={isInitialLoading}
        isMarketsLoading={isInitialLoading}
        onBetMutated={() => void loadDashboard(true)}
      />

      {statusTarget ? (
        <TransactionStatusModal
          isOpen
          onClose={() => setStatusTarget(null)}
          transaction={statusTarget.tx}
          targetStatus={statusTarget.status}
          onConfirm={handleConfirmTxStatus}
          isPending={isTxUpdating}
        />
      ) : null}
    </div>
  );
}
