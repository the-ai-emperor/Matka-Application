import "server-only";
import { and, asc, eq, isNull } from "drizzle-orm";
import {
  gameRatesTable,
  type GameRateRow,
} from "@repo/database/schema/markets/game_rates/game_rates.table";
import {
  marketHolidaysTable,
  type MarketHolidayRow,
} from "@repo/database/schema/markets/market_holidays/market_holidays.table";
import { marketResultsTable } from "@repo/database/schema/markets/market_results/market_results.table";
import {
  marketsTable,
  type MarketRow,
} from "@repo/database/schema/markets/markets/markets.table";
import { db } from "@repo/database/server";
import type {
  GameRate,
  Market,
  MarketHoliday,
  MarketResult,
  UserMarketsData,
} from "../types";
import { getGameName } from "../utils/game-rates";
import { getCurrentIstTimeInfo } from "../utils/market-status";
import { mapMarketResultRow } from "./results-service";

export type { UserMarketsData };

function normalizeTime(value: string): string {
  return value.length >= 5 ? value.slice(0, 5) : value;
}

function mapUserMarketRow(row: MarketRow): Market {
  return {
    id: row.id,
    name: row.name,
    openingTime: normalizeTime(row.opening_time),
    closingTime: normalizeTime(row.closing_time),
    isActive: row.is_active,
    isHoliday: row.is_holiday,
    weeklyHolidays: row.weekly_holidays as Market["weeklyHolidays"],
    isDeleted: row.is_deleted,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapUserHolidayRow(row: MarketHolidayRow): MarketHoliday {
  return {
    id: row.id,
    marketId: row.market_id,
    date: row.date,
    reason: row.reason,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapUserGameRateRow(
  row: GameRateRow,
  marketNameMap: ReadonlyMap<string, string>,
): GameRate {
  return {
    id: row.id,
    marketId: row.market_id,
    marketName: row.market_id
      ? (marketNameMap.get(row.market_id) ?? null)
      : null,
    gameType: row.game_type,
    gameName: getGameName(row.game_type) || row.game_type,
    baseValue: row.base_value,
    rateValue: row.rate_value,
    isFeatured: row.is_featured,
    isActive: row.is_active,
    isDeleted: row.is_deleted,
    description: null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export async function getUserMarketsData(): Promise<UserMarketsData> {
  const { dateStr: todayIst } = getCurrentIstTimeInfo();

  const [marketRows, holidayRows, rateRows, resultRows] = await Promise.all([
    db
      .select()
      .from(marketsTable)
      .where(eq(marketsTable.is_deleted, false))
      .orderBy(asc(marketsTable.opening_time), asc(marketsTable.created_at)),
    db
      .select()
      .from(marketHolidaysTable)
      .where(eq(marketHolidaysTable.date, todayIst)),
    db
      .select()
      .from(gameRatesTable)
      .where(
        and(
          eq(gameRatesTable.is_deleted, false),
          eq(gameRatesTable.is_active, true),
        ),
      ),
    db
      .select()
      .from(marketResultsTable)
      .where(eq(marketResultsTable.result_date, todayIst)),
  ]);

  const markets = marketRows.map(mapUserMarketRow);
  const marketNameMap = new Map(markets.map((m) => [m.id, m.name]));
  const resultsMap: Record<string, MarketResult> = {};
  for (const r of resultRows) {
    resultsMap[r.market_id] = mapMarketResultRow(r);
  }

  return {
    markets,
    holidays: holidayRows.map(mapUserHolidayRow),
    rates: rateRows.map((row) => mapUserGameRateRow(row, marketNameMap)),
    resultsMap,
    fetchedAt: Date.now(),
  };
}

export async function getDefaultGameRates(): Promise<GameRate[]> {
  const rateRows = await db
    .select()
    .from(gameRatesTable)
    .where(
      and(
        isNull(gameRatesTable.market_id),
        eq(gameRatesTable.is_deleted, false),
        eq(gameRatesTable.is_active, true),
      ),
    )
    .orderBy(asc(gameRatesTable.created_at));

  const emptyNameMap = new Map<string, string>();
  return rateRows.map((row) => mapUserGameRateRow(row, emptyNameMap));
}
