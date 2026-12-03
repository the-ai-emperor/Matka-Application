import type { GameRate, GameType, MarketLiveStatus } from "../types";
import {
  STANDARD_GAMES,
  formatIndianNumber,
  getEffectiveMultiplier,
} from "./game-rates";

export interface EffectiveGameRateResult {
  rate: number;
  multiplier: number;
  source: "market" | "default" | "fallback";
  baseValue: number;
  rateValue: number;
  rateDisplay: string;
}

export function isMarketRunning(status: MarketLiveStatus): boolean {
  return status === "running" || status === "open" || status === "opened";
}

export function formatRateRatio(baseValue: number, rateValue: number): string {
  if (baseValue <= 0) {
    return `1 : ${formatIndianNumber(rateValue)}`;
  }
  return `${formatIndianNumber(baseValue)} : ${formatIndianNumber(rateValue)}`;
}

export function resolveEffectiveRate(
  rates: readonly GameRate[],
  gameType: GameType,
  marketId?: string,
): EffectiveGameRateResult {
  const activeRates = rates.filter(
    (r) => r.isActive && !r.isDeleted && r.gameType === gameType,
  );

  const marketSpecific = marketId
    ? activeRates.find((r) => r.marketId === marketId)
    : undefined;
  if (marketSpecific) {
    const multiplier = getEffectiveMultiplier(
      marketSpecific.baseValue,
      marketSpecific.rateValue,
    );
    return {
      rate: multiplier,
      multiplier,
      source: "market",
      baseValue: marketSpecific.baseValue,
      rateValue: marketSpecific.rateValue,
      rateDisplay: formatRateRatio(
        marketSpecific.baseValue,
        marketSpecific.rateValue,
      ),
    };
  }

  const defaultRate = activeRates.find((r) => r.marketId === null);
  if (defaultRate) {
    const multiplier = getEffectiveMultiplier(
      defaultRate.baseValue,
      defaultRate.rateValue,
    );
    return {
      rate: multiplier,
      multiplier,
      source: "default",
      baseValue: defaultRate.baseValue,
      rateValue: defaultRate.rateValue,
      rateDisplay: formatRateRatio(
        defaultRate.baseValue,
        defaultRate.rateValue,
      ),
    };
  }

  const fallback = STANDARD_GAMES.find((g) => g.type === gameType);
  const baseValue = fallback?.defaultBase ?? 10;
  const rateValue = fallback?.defaultRate ?? 95;
  const multiplier = getEffectiveMultiplier(baseValue, rateValue);

  return {
    rate: multiplier,
    multiplier,
    source: "fallback",
    baseValue,
    rateValue,
    rateDisplay: formatRateRatio(baseValue, rateValue),
  };
}
