import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  isNull,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import type { AdminActor } from "@repo/auth/types";
import { Err } from "@repo/core/errors";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import {
  gameRatesTable,
  type GameRateRow,
} from "@repo/database/schema/markets/game_rates/game_rates.table";
import { marketBetsTable } from "@repo/database/schema/markets/market_bets/market_bets.table";
import {
  marketHolidaysTable,
  type MarketHolidayRow,
} from "@repo/database/schema/markets/market_holidays/market_holidays.table";
import { marketResultsTable } from "@repo/database/schema/markets/market_results/market_results.table";
import {
  marketsTable,
  type MarketRow,
} from "@repo/database/schema/markets/markets/markets.table";
import {
  buildAdminUserScopeCondition,
  db,
  getAdminUserDataScope,
  mapDbError,
} from "@repo/database/server";
import {
  createGameRateSchema,
  createMarketHolidaySchema,
  createMarketSchema,
  gameRateIdSchema,
  listGameRatesSchema,
  marketDashboardSummarySchema,
  marketHolidayIdSchema,
  marketIdSchema,
  updateGameRateSchema,
  updateMarketSchema,
  type CreateGameRateInput,
  type CreateMarketHolidayInput,
  type CreateMarketInput,
  type ListGameRatesInput,
  type MarketDashboardSummaryInput,
  type UpdateGameRateInput,
  type UpdateMarketInput,
} from "../schemas";
import type {
  AdminGameRatesData,
  AdminMarketsData,
  GameRate,
  Market,
  MarketDashboardSummary,
  MarketHoliday,
  MarketResult,
} from "../types";
import { getGameName, sortGameRates } from "../utils/game-rates";
import { getCurrentIstTimeInfo } from "../utils/market-status";
import { mapMarketResultRow } from "./results-service";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

function mapMarketRow(row: MarketRow): Market {
  return {
    id: row.id,
    name: row.name,
    openingTime: row.opening_time,
    closingTime: row.closing_time,
    isActive: row.is_active,
    isHoliday: row.is_holiday,
    weeklyHolidays: Array.isArray(row.weekly_holidays)
      ? row.weekly_holidays
      : [],
    isDeleted: row.is_deleted,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapHolidayRow(row: MarketHolidayRow): MarketHoliday {
  return {
    id: row.id,
    marketId: row.market_id,
    date: row.date,
    reason: row.reason,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function mapGameRateRow(
  row: GameRateRow,
  marketName: string | null = null,
): GameRate {
  return {
    id: row.id,
    marketId: row.market_id,
    marketName,
    gameType: row.game_type,
    gameName: getGameName(row.game_type),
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

export async function listMarkets(): Promise<Market[]> {
  const rows = await db
    .select()
    .from(marketsTable)
    .where(eq(marketsTable.is_deleted, false))
    .orderBy(asc(marketsTable.opening_time), asc(marketsTable.created_at));

  return rows.map(mapMarketRow);
}

export async function listMarketsForAdmin(
  caller: AdminActor,
): Promise<AdminMarketsData> {
  assertAdmin(caller);
  const { dateStr: todayIst } = getCurrentIstTimeInfo();

  const [marketRows, holidayRows, resultRows] = await Promise.all([
    db
      .select()
      .from(marketsTable)
      .where(eq(marketsTable.is_deleted, false))
      .orderBy(asc(marketsTable.opening_time), asc(marketsTable.created_at)),
    db
      .select()
      .from(marketHolidaysTable)
      .orderBy(desc(marketHolidaysTable.date)),
    db
      .select()
      .from(marketResultsTable)
      .where(eq(marketResultsTable.result_date, todayIst)),
  ]);

  const resultsMap: Record<string, MarketResult> = {};
  for (const r of resultRows) {
    resultsMap[r.market_id] = mapMarketResultRow(r);
  }

  return {
    markets: marketRows.map(mapMarketRow),
    holidays: holidayRows.map(mapHolidayRow),
    resultsMap,
  };
}

export async function createMarketByAdmin(
  caller: AdminActor,
  input: CreateMarketInput,
): Promise<Market> {
  assertAdmin(caller);
  const parsed = createMarketSchema.parse(input);

  const [created] = await db
    .insert(marketsTable)
    .values({
      name: parsed.name,
      opening_time: parsed.openingTime,
      closing_time: parsed.closingTime,
      is_active: parsed.isActive,
      is_holiday: parsed.isHoliday,
      weekly_holidays: parsed.weeklyHolidays,
      is_deleted: false,
    })
    .returning();

  if (!created) {
    throw Err.internal("Failed to create market");
  }

  return mapMarketRow(created);
}

export async function updateMarketByAdmin(
  caller: AdminActor,
  input: UpdateMarketInput,
): Promise<Market> {
  assertAdmin(caller);
  const parsed = updateMarketSchema.parse(input);

  const updates: Partial<typeof marketsTable.$inferInsert> = {
    updated_at: new Date(),
  };
  if (parsed.name !== undefined) updates.name = parsed.name;
  if (parsed.openingTime !== undefined) {
    updates.opening_time = parsed.openingTime;
  }
  if (parsed.closingTime !== undefined) {
    updates.closing_time = parsed.closingTime;
  }
  if (parsed.isActive !== undefined) updates.is_active = parsed.isActive;
  if (parsed.isHoliday !== undefined) updates.is_holiday = parsed.isHoliday;
  if (parsed.weeklyHolidays !== undefined) {
    updates.weekly_holidays = parsed.weeklyHolidays;
  }

  const [updated] = await db
    .update(marketsTable)
    .set(updates)
    .where(
      and(eq(marketsTable.id, parsed.id), eq(marketsTable.is_deleted, false)),
    )
    .returning();

  if (!updated) {
    throw Err.notFound("Market not found");
  }

  return mapMarketRow(updated);
}

export async function deleteMarketByAdmin(
  caller: AdminActor,
  id: string,
): Promise<{ deleted: true }> {
  assertAdmin(caller);
  const parsed = marketIdSchema.parse({ id });

  const [updated] = await db
    .update(marketsTable)
    .set({
      is_deleted: true,
      is_active: false,
      updated_at: new Date(),
    })
    .where(
      and(eq(marketsTable.id, parsed.id), eq(marketsTable.is_deleted, false)),
    )
    .returning({ id: marketsTable.id });

  if (!updated) {
    throw Err.notFound("Market not found");
  }

  return { deleted: true };
}

export async function createMarketHolidayByAdmin(
  caller: AdminActor,
  input: CreateMarketHolidayInput,
): Promise<MarketHoliday> {
  assertAdmin(caller);
  const parsed = createMarketHolidaySchema.parse(input);

  const [created] = await db
    .insert(marketHolidaysTable)
    .values({
      market_id: parsed.marketId,
      date: parsed.date,
      reason: parsed.reason,
    })
    .returning();

  if (!created) {
    throw Err.internal("Failed to create market holiday");
  }

  return mapHolidayRow(created);
}

export async function deleteMarketHolidayByAdmin(
  caller: AdminActor,
  id: string,
): Promise<{ deleted: true }> {
  assertAdmin(caller);
  const parsed = marketHolidayIdSchema.parse({ id });

  await db
    .delete(marketHolidaysTable)
    .where(eq(marketHolidaysTable.id, parsed.id));

  return { deleted: true };
}

export async function listGameRatesForAdmin(
  caller: AdminActor,
  input: ListGameRatesInput = {},
): Promise<AdminGameRatesData> {
  assertAdmin(caller);
  const parsed = listGameRatesSchema.parse(input);

  const conditions: SQL[] = [eq(gameRatesTable.is_deleted, false)];
  if (parsed.marketId === null) {
    conditions.push(isNull(gameRatesTable.market_id));
  } else if (parsed.marketId) {
    conditions.push(eq(gameRatesTable.market_id, parsed.marketId));
  }

  const [rateRows, markets] = await Promise.all([
    db
      .select({
        rate: gameRatesTable,
        marketName: marketsTable.name,
      })
      .from(gameRatesTable)
      .leftJoin(
        marketsTable,
        and(
          eq(gameRatesTable.market_id, marketsTable.id),
          eq(marketsTable.is_deleted, false),
        ),
      )
      .where(and(...conditions))
      .orderBy(asc(gameRatesTable.rate_value)),
    listMarkets(),
  ]);

  const mapped = rateRows.map((row) =>
    mapGameRateRow(row.rate, row.marketName ?? null),
  );

  return {
    rates: sortGameRates(mapped),
    markets,
  };
}

export async function getGameRateByIdForAdmin(
  caller: AdminActor,
  id: string,
): Promise<GameRate | null> {
  assertAdmin(caller);
  const parsed = gameRateIdSchema.parse({ id });

  const [row] = await db
    .select({
      rate: gameRatesTable,
      marketName: marketsTable.name,
    })
    .from(gameRatesTable)
    .leftJoin(
      marketsTable,
      and(
        eq(gameRatesTable.market_id, marketsTable.id),
        eq(marketsTable.is_deleted, false),
      ),
    )
    .where(
      and(
        eq(gameRatesTable.id, parsed.id),
        eq(gameRatesTable.is_deleted, false),
      ),
    )
    .limit(1);

  if (!row) return null;
  return mapGameRateRow(row.rate, row.marketName ?? null);
}

export async function createGameRateByAdmin(
  caller: AdminActor,
  input: CreateGameRateInput,
): Promise<GameRate> {
  assertAdmin(caller);
  const parsed = createGameRateSchema.parse(input);
  const marketId = parsed.marketId ?? null;

  try {
    const [created] = await db
      .insert(gameRatesTable)
      .values({
        market_id: marketId,
        game_type: parsed.gameType,
        base_value: parsed.baseValue,
        rate_value: parsed.rateValue,
        is_featured: parsed.isFeatured,
        is_active: parsed.isActive,
        is_deleted: false,
      })
      .returning();

    if (!created) {
      throw Err.internal("Failed to create game rate");
    }

    let marketName: string | null = null;
    if (created.market_id) {
      const [mk] = await db
        .select({ name: marketsTable.name })
        .from(marketsTable)
        .where(
          and(
            eq(marketsTable.id, created.market_id),
            eq(marketsTable.is_deleted, false),
          ),
        )
        .limit(1);
      marketName = mk?.name ?? null;
    }

    return mapGameRateRow(created, marketName);
  } catch (err) {
    const mapped = mapDbError(err);
    if (mapped.mapped && mapped.code === "GAME_RATE_ALREADY_EXISTS") {
      throw Err.conflict(
        `A rate for "${getGameName(parsed.gameType)}" already exists for ${marketId ? "this market" : "market default"}.`,
      );
    }
    throw err;
  }
}

export async function updateGameRateByAdmin(
  caller: AdminActor,
  input: UpdateGameRateInput,
): Promise<GameRate> {
  assertAdmin(caller);
  const parsed = updateGameRateSchema.parse(input);

  const updates: Partial<typeof gameRatesTable.$inferInsert> = {
    updated_at: new Date(),
  };
  if (parsed.marketId !== undefined) {
    updates.market_id = parsed.marketId ?? null;
  }
  if (parsed.gameType !== undefined) updates.game_type = parsed.gameType;
  if (parsed.baseValue !== undefined) updates.base_value = parsed.baseValue;
  if (parsed.rateValue !== undefined) updates.rate_value = parsed.rateValue;
  if (parsed.isFeatured !== undefined) updates.is_featured = parsed.isFeatured;
  if (parsed.isActive !== undefined) updates.is_active = parsed.isActive;

  try {
    const [updated] = await db
      .update(gameRatesTable)
      .set(updates)
      .where(
        and(
          eq(gameRatesTable.id, parsed.id),
          eq(gameRatesTable.is_deleted, false),
        ),
      )
      .returning();

    if (!updated) {
      throw Err.notFound("Game rate not found");
    }

    let marketName: string | null = null;
    if (updated.market_id) {
      const [mk] = await db
        .select({ name: marketsTable.name })
        .from(marketsTable)
        .where(
          and(
            eq(marketsTable.id, updated.market_id),
            eq(marketsTable.is_deleted, false),
          ),
        )
        .limit(1);
      marketName = mk?.name ?? null;
    }

    return mapGameRateRow(updated, marketName);
  } catch (err) {
    const mapped = mapDbError(err);
    if (mapped.mapped && mapped.code === "GAME_RATE_ALREADY_EXISTS") {
      throw Err.conflict(
        "A rate for this game already exists for this market.",
      );
    }
    throw err;
  }
}

export async function deleteGameRateByAdmin(
  caller: AdminActor,
  id: string,
): Promise<{ deleted: true }> {
  assertAdmin(caller);
  const parsed = gameRateIdSchema.parse({ id });

  await db.delete(gameRatesTable).where(eq(gameRatesTable.id, parsed.id));

  return { deleted: true };
}

export async function getMarketDashboardSummaryForAdmin(
  caller: AdminActor,
  input: MarketDashboardSummaryInput,
): Promise<MarketDashboardSummary | null> {
  assertAdmin(caller);
  const parsed = marketDashboardSummarySchema.parse(input);
  const { dateStr: todayIst } = getCurrentIstTimeInfo();

  const dateFrom = parsed.dateFrom || todayIst;
  const dateTo = parsed.dateTo || todayIst;
  const resultLookupDate = dateFrom === dateTo ? dateFrom : todayIst;
  const scope = await getAdminUserDataScope();

  const kpiConditions = [
    eq(marketBetsTable.market_id, parsed.marketId),
    gte(marketBetsTable.bet_date, dateFrom),
    lte(marketBetsTable.bet_date, dateTo),
  ];
  const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
  if (scopeCond) {
    kpiConditions.push(scopeCond);
  }

  const [
    marketRows,
    allMarketRows,
    holidayRows,
    rateRows,
    resultRows,
    kpiRows,
  ] = await Promise.all([
    db
      .select()
      .from(marketsTable)
      .where(
        and(
          eq(marketsTable.id, parsed.marketId),
          eq(marketsTable.is_deleted, false),
        ),
      )
      .limit(1),
    db
      .select()
      .from(marketsTable)
      .where(eq(marketsTable.is_deleted, false))
      .orderBy(asc(marketsTable.opening_time), asc(marketsTable.created_at)),
    db
      .select()
      .from(marketHolidaysTable)
      .where(eq(marketHolidaysTable.market_id, parsed.marketId))
      .orderBy(desc(marketHolidaysTable.date)),
    db
      .select()
      .from(gameRatesTable)
      .where(
        and(
          eq(gameRatesTable.is_deleted, false),
          or(
            isNull(gameRatesTable.market_id),
            eq(gameRatesTable.market_id, parsed.marketId),
          ),
        ),
      ),
    db
      .select()
      .from(marketResultsTable)
      .where(
        and(
          eq(marketResultsTable.market_id, parsed.marketId),
          eq(marketResultsTable.result_date, resultLookupDate),
        ),
      )
      .limit(1),
    db
      .select({
        totalBets: count(),
        totalInflow: sql<number>`COALESCE(SUM(${marketBetsTable.amount}), 0)`,
        totalPayout: sql<number>`COALESCE(SUM(CASE WHEN ${marketBetsTable.win_status} = 'win' THEN ${marketBetsTable.win_amount} ELSE 0 END), 0)`,
        wonCount: sql<number>`COUNT(*) FILTER (WHERE ${marketBetsTable.win_status} = 'win')`,
        lostCount: sql<number>`COUNT(*) FILTER (WHERE ${marketBetsTable.win_status} = 'lost')`,
        pendingCount: sql<number>`COUNT(*) FILTER (WHERE ${marketBetsTable.win_status} = 'pending')`,
      })
      .from(marketBetsTable)
      .leftJoin(authTable, eq(marketBetsTable.auth_id, authTable.id))
      .where(and(...kpiConditions)),
  ]);

  const marketRow = marketRows[0];
  if (!marketRow) return null;

  const market = mapMarketRow(marketRow);
  const kpiRow = kpiRows[0];
  const totalInflow = Number(kpiRow?.totalInflow ?? 0);
  const totalPayout = Number(kpiRow?.totalPayout ?? 0);

  return {
    market,
    holidays: holidayRows.map(mapHolidayRow),
    allMarkets: allMarketRows.map(mapMarketRow),
    rates: sortGameRates(
      rateRows.map((r) => mapGameRateRow(r, r.market_id ? market.name : null)),
    ),
    todayResult: resultRows[0] ? mapMarketResultRow(resultRows[0]) : null,
    kpis: {
      totalBets: Number(kpiRow?.totalBets ?? 0),
      totalInflow,
      totalPayout,
      netProfit: totalInflow - totalPayout,
      wonCount: Number(kpiRow?.wonCount ?? 0),
      lostCount: Number(kpiRow?.lostCount ?? 0),
      pendingCount: Number(kpiRow?.pendingCount ?? 0),
    },
  };
}
