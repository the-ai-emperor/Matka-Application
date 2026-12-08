import type {
  GameType,
  Market,
  MarketHoliday,
  MarketResultSummary,
} from "../types";
import { computeMarketStatus } from "./market-status";

export type BetSession = "open" | "close";

export interface SessionAvailability {
  isOpenAvailable: boolean;
  isCloseAvailable: boolean;
  defaultSession: BetSession;
  openCutoffPassed: boolean;
  closeCutoffPassed: boolean;
  isMarketClosed: boolean;
  reason?: string;
}

export const PRE_OPEN_ONLY_GAMES: ReadonlySet<GameType> = new Set([
  "jodi",
  "half_sangam",
  "full_sangam",
]);

export function isPreOpenOnlyGame(gameType: GameType): boolean {
  return PRE_OPEN_ONLY_GAMES.has(gameType);
}

export function getSessionAvailability(
  market: Market,
  holidays: readonly MarketHoliday[] = [],
  now: Date = new Date(),
  result?: MarketResultSummary | null,
): SessionAvailability {
  const computed = computeMarketStatus(
    market,
    [...holidays],
    result ?? null,
    now,
  );

  if (!market.isActive || computed.status === "inactive") {
    return {
      isOpenAvailable: false,
      isCloseAvailable: false,
      defaultSession: "open",
      openCutoffPassed: true,
      closeCutoffPassed: true,
      isMarketClosed: true,
      reason: "Market is currently inactive",
    };
  }

  if (computed.status === "holiday") {
    return {
      isOpenAvailable: false,
      isCloseAvailable: false,
      defaultSession: "open",
      openCutoffPassed: true,
      closeCutoffPassed: true,
      isMarketClosed: true,
      reason: computed.holidayReason || "Market is closed for holiday today",
    };
  }

  if (computed.status === "closed") {
    return {
      isOpenAvailable: false,
      isCloseAvailable: false,
      defaultSession: "open",
      openCutoffPassed: true,
      closeCutoffPassed: true,
      isMarketClosed: true,
      reason: "Market is closed for today",
    };
  }

  if (computed.status === "opened") {
    return {
      isOpenAvailable: false,
      isCloseAvailable: true,
      defaultSession: "close",
      openCutoffPassed: true,
      closeCutoffPassed: false,
      isMarketClosed: false,
      reason: "Open session has closed. Close session is active.",
    };
  }

  return {
    isOpenAvailable: true,
    isCloseAvailable: true,
    defaultSession: "open",
    openCutoffPassed: false,
    closeCutoffPassed: false,
    isMarketClosed: false,
  };
}
