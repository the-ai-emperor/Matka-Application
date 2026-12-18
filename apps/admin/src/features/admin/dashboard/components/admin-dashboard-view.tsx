"use client";

import * as React from "react";
import {
  getTodayDateRange,
  type DateRange,
} from "@repo/common/components/date-range-picker";
import type { MarketBetWithDetails } from "@repo/markets/types";
import type { Transaction } from "@repo/transactions/types";
import {
  computeDummyBetStats,
  computeDummyTransactionStats,
  createInitialDummyBets,
  createInitialDummyMarkets,
  createInitialDummyResults,
  createInitialDummyTransactions,
  isIsoInIstRange,
  type PendingMarketItem,
} from "../data/dummy-dashboard-data";
import { DashboardBidsAndPendingResults } from "./dashboard-bids-and-pending-results";
import { DashboardTopBar } from "./dashboard-top-bar";
import { DashboardTransactionsOverview } from "./dashboard-transactions-overview";
import { FundsOverviewSection } from "./funds-overview-section";
import { MarketOverviewSection } from "./market-overview-section";
import { PlatformOverviewSection } from "./platform-overview-section";

export function AdminDashboardView() {
  const [dateRange, setDateRange] =
    React.useState<DateRange>(getTodayDateRange);
  const [transactions, setTransactions] = React.useState<Transaction[]>(
    createInitialDummyTransactions,
  );
  const [bets, setBets] = React.useState<MarketBetWithDetails[]>(
    createInitialDummyBets,
  );
  const [markets] = React.useState(createInitialDummyMarkets);
  const [results] = React.useState(createInitialDummyResults);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const refreshTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleRefresh = React.useCallback(() => {
    setIsRefreshing(true);
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
      refreshTimerRef.current = null;
    }, 250);
  }, []);

  const filteredTransactions = React.useMemo(
    () =>
      transactions
        .filter((tx) =>
          isIsoInIstRange(tx.createdAt, dateRange.from, dateRange.to),
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [transactions, dateRange.from, dateRange.to],
  );

  const filteredBets = React.useMemo(
    () =>
      bets
        .filter((bet) =>
          isIsoInIstRange(bet.createdAt, dateRange.from, dateRange.to),
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [bets, dateRange.from, dateRange.to],
  );

  const txStats = React.useMemo(
    () => computeDummyTransactionStats(filteredTransactions),
    [filteredTransactions],
  );

  const mainBetsStats = React.useMemo(
    () => computeDummyBetStats(filteredBets),
    [filteredBets],
  );

  const recentDeposits = React.useMemo(
    () =>
      filteredTransactions.filter((tx) => tx.kind === "deposit").slice(0, 15),
    [filteredTransactions],
  );

  const recentWithdrawals = React.useMemo(
    () =>
      filteredTransactions
        .filter((tx) => tx.kind === "withdrawal")
        .slice(0, 15),
    [filteredTransactions],
  );

  const recentMainBets = React.useMemo(
    () => filteredBets.slice(0, 15),
    [filteredBets],
  );

  const pendingMarkets: PendingMarketItem[] = React.useMemo(() => {
    const resultByMarket = new Map(results.map((r) => [r.marketId, r]));
    return markets
      .filter((m) => m.isActive)
      .map((market) => {
        const result = resultByMarket.get(market.id) ?? null;
        const isFullDeclared = Boolean(
          result?.fullResultAt || result?.closePanna,
        );
        const isHalfDeclared = Boolean(
          result?.halfResultAt || result?.openPanna,
        );
        return { market, result, isHalfDeclared, isFullDeclared };
      })
      .filter((item) => !item.isFullDeclared)
      .sort((a, b) =>
        a.market.name.localeCompare(b.market.name, undefined, {
          sensitivity: "base",
        }),
      );
  }, [markets, results]);

  const handleTransactionStatus = React.useCallback(
    (tx: Transaction, nextStatus: "success" | "failed") => {
      const now = new Date().toISOString();
      setTransactions((prev) =>
        prev.map((item) =>
          item.id === tx.id
            ? {
                ...item,
                status: nextStatus,
                systemNote:
                  nextStatus === "success"
                    ? "Approved by Admin"
                    : "Declined by Admin",
                updatedAt: now,
              }
            : item,
        ),
      );
    },
    [],
  );

  const handleUpdateBet = React.useCallback((updated: MarketBetWithDetails) => {
    setBets((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }, []);

  const handleDeleteBet = React.useCallback((betId: string) => {
    setBets((prev) => prev.filter((item) => item.id !== betId));
  }, []);

  return (
    <div className="space-y-6 pb-8">
      <DashboardTopBar
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      <FundsOverviewSection
        totalDeposit={txStats.totalDeposit}
        totalWithdrawal={txStats.totalWithdrawal}
        isLoading={isRefreshing}
      />

      <MarketOverviewSection
        title="Main market overview"
        stats={mainBetsStats}
        isLoading={isRefreshing}
      />

      <PlatformOverviewSection
        betLoss={mainBetsStats.lossStake}
        settlementDeduct={txStats.settlementSubtract}
        bonuses={txStats.bonusGiven}
        settlementAdd={txStats.settlementAdd}
        betWin={mainBetsStats.totalWin}
        isLoading={isRefreshing}
      />

      <DashboardTransactionsOverview
        deposits={recentDeposits}
        withdrawals={recentWithdrawals}
        isLoading={isRefreshing}
        onApprove={(tx) => handleTransactionStatus(tx, "success")}
        onDecline={(tx) => handleTransactionStatus(tx, "failed")}
      />

      <DashboardBidsAndPendingResults
        recentBets={recentMainBets}
        pendingMarkets={pendingMarkets}
        isBetsLoading={isRefreshing}
        isMarketsLoading={isRefreshing}
        onUpdateBet={handleUpdateBet}
        onDeleteBet={handleDeleteBet}
      />
    </div>
  );
}
