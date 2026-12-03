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
  halfResultAt?: string | null;
  fullResultAt?: string | null;
  openPanna?: string | null;
  closePanna?: string | null;
}

export interface AdminMarketsData {
  markets: Market[];
  holidays: MarketHoliday[];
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
}

export interface BetStats {
  totalCount: number;
  totalStake: number;
  totalWin: number;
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
