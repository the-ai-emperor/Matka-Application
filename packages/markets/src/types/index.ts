import { gameTypeValues, type GameType } from "@repo/database/enums/game_type";

export { gameTypeValues, type GameType };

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
