import { gameTypeValues, type GameType } from "@repo/database/enums/game_type";
import {
  winningStatusValues,
  type WinningStatus,
} from "@repo/database/enums/winning_status";

export { gameTypeValues, type GameType };
export { winningStatusValues, type WinningStatus };

export type BetSession = "open" | "close";

export type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type MarketLiveStatus =
  | "running"
  | "opened"
  | "closed"
  | "open"
  | "not_opened_yet"
  | "holiday"
  | "inactive";

export interface Market {
  id: string;
  name: string;
  openingTime: string;
  closingTime: string;
  isActive: boolean;
  isHoliday: boolean;
  weeklyHolidays: string[];
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MarketHoliday {
  id: string;
  marketId: string;
  date: string;
  reason: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarketComputedStatus {
  status: MarketLiveStatus;
  statusLabel: string;
  isTodayHoliday: boolean;
  holidayReason?: string;
  formattedOpenTime: string;
  formattedCloseTime: string;
}

export interface MarketResultSummary {
  id?: string;
  halfResultAt?: string | null;
  fullResultAt?: string | null;
  openPanna?: string | null;
  closePanna?: string | null;
  openDigit?: string | null;
  closeDigit?: string | null;
  jodi?: string | null;
}

export type ResultStatus = "pending" | "half" | "full";

export interface MarketResult {
  id: string;
  marketId: string;
  resultDate: string;
  openPanna: string | null;
  closePanna: string | null;
  openDigit: string | null;
  closeDigit: string | null;
  jodi: string | null;
  halfResultAt: string | null;
  fullResultAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminMarketsData {
  markets: Market[];
  holidays: MarketHoliday[];
  resultsMap?: Record<string, MarketResult>;
}

export interface GameRate {
  id: string;
  marketId: string | null;
  marketName: string | null;
  gameType: GameType;
  gameName: string;
  baseValue: number;
  rateValue: number;
  isFeatured: boolean;
  isActive: boolean;
  isDeleted: boolean;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StandardGameDef {
  type: GameType;
  name: string;
  defaultBase: number;
  defaultRate: number;
}

export interface AdminGameRatesData {
  rates: GameRate[];
  markets: Market[];
}

export interface UserMarketsData {
  markets: Market[];
  holidays: MarketHoliday[];
  rates: GameRate[];
  resultsMap: Record<string, MarketResult>;
  fetchedAt: number;
}

export interface MarketBet {
  id: string;
  authId: string;
  marketId: string;
  gameType: GameType;
  gameName: string;
  session: BetSession | null;
  primaryOption: string;
  secondaryOption: string | null;
  amount: number;
  rateMultiplier: number;
  potentialPayout: number;
  winStatus: WinningStatus;
  winAmount: number;
  betDate: string;
  resultId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BetUserSummary {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
}

export interface BetMarketSummary {
  id: string;
  name: string;
  openingTime: string;
  closingTime: string;
}

export interface MarketBetWithDetails extends MarketBet {
  user: BetUserSummary | null;
  market: BetMarketSummary | null;
  result?: MarketResultSummary | null;
}

export interface BetStats {
  totalCount: number;
  totalStake: number;
  totalWin: number;
  potentialWinPayout: number;
  pendingCount: number;
  wonCount: number;
  lostCount: number;
  lossStake: number;
  pendingStake: number;
}

export interface GameTurnoverItem {
  gameType: GameType;
  gameName: string;
  bidsCount: number;
  totalAmount: number;
}

export interface ListBetsResult {
  bets: MarketBetWithDetails[];
  total: number;
  stats: BetStats;
}

export interface AdminBidsOverviewData {
  stats: BetStats;
  turnover: GameTurnoverItem[];
}

export interface PlaceBetsResult {
  success: true;
  betCount: number;
  totalAmount: number;
  totalPotentialPayout: number;
  newBalance: number;
}

export type PreviewResultFilter = "all" | "win" | "lost" | "unknown";
export type PreviewSimulatedStatus = "win" | "lost" | "unknown";

export interface PreviewResultStats {
  totalBetsCount: number;
  totalInflow: number;
  totalPayout: number;
  winningBetsCount: number;
  losingBetsCount: number;
  pendingBetsCount: number;
  affectedUsersCount: number;
}

export interface PreviewEvaluatedBet {
  id: string;
  authId: string;
  userName: string;
  userPhone: string;
  gameType: GameType;
  gameName: string;
  session: BetSession | null;
  primaryOption: string;
  secondaryOption: string | null;
  amount: number;
  potentialPayout: number;
  winStatus: WinningStatus;
  winAmount: number;
  simulatedStatus: PreviewSimulatedStatus;
  betDate: string;
  createdAt: string;
}

export interface PreviewResultResponse {
  stats: PreviewResultStats;
  bets: PreviewEvaluatedBet[];
  totalFiltered: number;
}

export type DeclareResultType = "half" | "full";

export interface DeclareResultResponse {
  result: MarketResult;
  winningBetsCount: number;
  losingBetsCount: number;
  totalPayout: number;
  creditedUsersCount: number;
}

export interface DeleteResultResponse {
  deletedResultId: string;
  revertedBetsCount: number;
  revertedTransactionsCount: number;
  deductedUsersCount: number;
}

export interface ResultDetailsStats {
  totalBetsCount: number;
  totalInflow: number;
  totalPayout: number;
  winningBetsCount: number;
  losingBetsCount: number;
  pendingBetsCount: number;
  affectedUsersCount: number;
}

export interface ResultDetailsResponse {
  result: MarketResult;
  market: Market;
  stats: ResultDetailsStats;
  bets: PreviewEvaluatedBet[];
  totalFiltered: number;
}

export interface MarketDailyStatItem {
  inflow: number;
  payout: number;
  betsCount: number;
  usersCount: number;
}

export interface ResultsListDateSummary {
  results: MarketResult[];
  totalBets: number;
  totalInflow: number;
  totalPayout: number;
  uniqueUsers: number;
  statsMap: Record<string, MarketDailyStatItem>;
}

export interface MarketDashboardKPIs {
  totalBets: number;
  totalInflow: number;
  totalPayout: number;
  netProfit: number;
  wonCount: number;
  lostCount: number;
  pendingCount: number;
}

export interface MarketDashboardSummary {
  market: Market;
  holidays: MarketHoliday[];
  allMarkets: Market[];
  rates: GameRate[];
  todayResult: MarketResult | null;
  kpis: MarketDashboardKPIs;
}
