import { getDashboardUsersSummaryForAdmin } from "@repo/auth/server";
import type {
  AdminActor,
  AdminDashboardUsersSummary,
} from "@repo/auth/types";
import {
  getResultsByDate,
  listBetsForAdmin,
  listMarketsForAdmin,
} from "@repo/markets/server";
import type {
  BetStats,
  Market,
  MarketBetWithDetails,
  MarketResult,
} from "@repo/markets/types";
import {
  computeResultStatus,
  isMarketHolidayOnDate,
} from "@repo/markets/utils";
import {
  getTransactionStatsForAdmin,
  listTransactionsForAdmin,
} from "@repo/transactions/server";
import type { Transaction, TransactionStats } from "@repo/transactions/types";
import { getTodayIstDateString } from "@repo/transactions/utils";

export interface PendingMarketItem {
  market: Market;
  result: MarketResult | null;
  isHalfDeclared: boolean;
  isFullDeclared: boolean;
}

export interface AdminDashboardData {
  userSummary: AdminDashboardUsersSummary;
  txStats: TransactionStats;
  betStats: BetStats;
  recentDeposits: Transaction[];
  recentWithdrawals: Transaction[];
  recentBets: MarketBetWithDetails[];
  pendingMarkets: PendingMarketItem[];
  selectedDate: string;
}

export interface FetchAdminDashboardParams {
  dateFrom?: string;
  dateTo?: string;
}

const toSec = (time?: string): number => {
  if (!time) return 0;
  const [h, m, s] = time.split(":");
  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
};

export async function fetchAdminDashboardData(
  actor: AdminActor,
  params: FetchAdminDashboardParams = {},
): Promise<AdminDashboardData> {
  const dateFrom = params.dateFrom?.trim() || undefined;
  const dateTo = params.dateTo?.trim() || undefined;
  const todayIst = getTodayIstDateString();
  const selectedDate = dateTo || dateFrom || todayIst;
  const reuseTodayResults = selectedDate === todayIst;

  const [
    userSummary,
    txStats,
    depositsResult,
    withdrawalsResult,
    betsResult,
    marketsData,
    selectedDateResults,
  ] = await Promise.all([
    getDashboardUsersSummaryForAdmin(actor),
    getTransactionStatsForAdmin(actor, { dateFrom, dateTo }),
    listTransactionsForAdmin(actor, {
      kind: "deposit",
      dateFrom,
      dateTo,
      sortBy: "created_at",
      sortDirection: "desc",
      page: 1,
      limit: 15,
    }),
    listTransactionsForAdmin(actor, {
      kind: "withdrawal",
      dateFrom,
      dateTo,
      sortBy: "created_at",
      sortDirection: "desc",
      page: 1,
      limit: 15,
    }),
    listBetsForAdmin(actor, {
      dateFrom,
      dateTo,
      page: 1,
      limit: 15,
    }),
    listMarketsForAdmin(actor),
    reuseTodayResults
      ? Promise.resolve(null)
      : getResultsByDate(actor, selectedDate),
  ]);

  const resultByMarket = reuseTodayResults
    ? new Map(Object.entries(marketsData.resultsMap ?? {}))
    : new Map((selectedDateResults ?? []).map((r) => [r.marketId, r]));

  const pendingMarkets: PendingMarketItem[] = marketsData.markets
    .filter((m) => m.isActive && !m.isDeleted)
    .filter(
      (m) =>
        !isMarketHolidayOnDate(m, selectedDate, marketsData.holidays).isHoliday,
    )
    .map((market) => {
      const result = resultByMarket.get(market.id) ?? null;
      const status = computeResultStatus(result);
      const isFullDeclared =
        status === "full" || Boolean(result?.closePanna);
      const isHalfDeclared =
        status === "half" || Boolean(!isFullDeclared && result?.openPanna);
      return { market, result, isHalfDeclared, isFullDeclared };
    })
    .filter((item) => !item.isFullDeclared)
    .sort((a, b) => {
      const openDiff =
        toSec(a.market.openingTime) - toSec(b.market.openingTime);
      if (openDiff !== 0) return openDiff;
      const closeDiff =
        toSec(a.market.closingTime) - toSec(b.market.closingTime);
      if (closeDiff !== 0) return closeDiff;
      return a.market.name.localeCompare(b.market.name, undefined, {
        sensitivity: "base",
      });
    });

  return {
    userSummary,
    txStats,
    betStats: betsResult.stats,
    recentDeposits: depositsResult.transactions,
    recentWithdrawals: withdrawalsResult.transactions,
    recentBets: betsResult.bets,
    pendingMarkets,
    selectedDate,
  };
}

