import "server-only";
import type { AdminActor } from "@repo/auth/types";
import {
  getResultsByDate,
  listBetsForAdmin,
  listMarketsForAdmin,
} from "@repo/markets/server";
import {
  getTransactionStatsForAdmin,
  listTransactionsForAdmin,
} from "@repo/transactions/server";
import { getTodayIstDateString } from "@repo/transactions/utils";
import type { AdminDashboardData, PendingMarketItem } from "../types";

export interface FetchAdminDashboardParams {
  dateFrom?: string;
  dateTo?: string;
}

export async function fetchAdminDashboardData(
  actor: AdminActor,
  params: FetchAdminDashboardParams = {},
): Promise<AdminDashboardData> {
  const dateFrom = params.dateFrom?.trim() || undefined;
  const dateTo = params.dateTo?.trim() || undefined;
  const selectedDate = dateTo || dateFrom || getTodayIstDateString();

  const [
    txStats,
    depositsResult,
    withdrawalsResult,
    betsResult,
    marketsData,
    results,
  ] = await Promise.all([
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
    getResultsByDate(actor, selectedDate),
  ]);

  const resultByMarket = new Map(results.map((r) => [r.marketId, r]));

  const pendingMarkets: PendingMarketItem[] = marketsData.markets
    .filter((m) => m.isActive && !m.isDeleted)
    .map((market) => {
      const result = resultByMarket.get(market.id) ?? null;
      const isFullDeclared = Boolean(
        result?.fullResultAt || result?.closePanna,
      );
      const isHalfDeclared = Boolean(result?.halfResultAt || result?.openPanna);
      return { market, result, isHalfDeclared, isFullDeclared };
    })
    .filter((item) => !item.isFullDeclared)
    .sort((a, b) =>
      a.market.name.localeCompare(b.market.name, undefined, {
        sensitivity: "base",
      }),
    );

  return {
    txStats,
    betStats: betsResult.stats,
    recentDeposits: depositsResult.transactions,
    recentWithdrawals: withdrawalsResult.transactions,
    recentBets: betsResult.bets,
    pendingMarkets,
    selectedDate,
  };
}
