import type { AdminDashboardUsersSummary } from "@repo/auth/types";
import type {
  BetStats,
  Market,
  MarketBetWithDetails,
  MarketResult,
} from "@repo/markets/types";
import type { Transaction, TransactionStats } from "@repo/transactions/types";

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

