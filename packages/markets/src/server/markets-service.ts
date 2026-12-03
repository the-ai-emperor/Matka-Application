import "server-only";
import { and, asc, desc, eq, isNull, type SQL } from "drizzle-orm";
import type { AuthUser } from "@repo/auth/types";
import { Err } from "@repo/core/errors";
import {
  gameRatesTable,
  type GameRateRow,
} from "@repo/database/schema/markets/game_rates/game_rates.table";
import {
  marketHolidaysTable,
  type MarketHolidayRow,
} from "@repo/database/schema/markets/market_holidays/market_holidays.table";
import {
  marketsTable,
  type MarketRow,
} from "@repo/database/schema/markets/markets/markets.table";
import { db, mapDbError } from "@repo/database/server";
import {
  createGameRateSchema,
  createMarketHolidaySchema,
  createMarketSchema,
  gameRateIdSchema,
  listGameRatesSchema,
  marketHolidayIdSchema,
  marketIdSchema,
  updateGameRateSchema,
  updateMarketSchema,
  type CreateGameRateInput,
  type CreateMarketHolidayInput,
  type CreateMarketInput,
  type ListGameRatesInput,
  type UpdateGameRateInput,
  type UpdateMarketInput,
} from "../schemas";
import type {
  AdminGameRatesData,
  AdminMarketsData,
  GameRate,
  Market,
  MarketHoliday,
} from "../types";
import { getGameName, sortGameRates } from "../utils/game-rates";

function assertAdmin(caller: AuthUser): void {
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
  caller: AuthUser,
): Promise<AdminMarketsData> {
  assertAdmin(caller);

  const [marketRows, holidayRows] = await Promise.all([
    db
      .select()
      .from(marketsTable)
      .where(eq(marketsTable.is_deleted, false))
      .orderBy(asc(marketsTable.opening_time), asc(marketsTable.created_at)),
    db
      .select()
      .from(marketHolidaysTable)
      .orderBy(desc(marketHolidaysTable.date)),
  ]);

  return {
    markets: marketRows.map(mapMarketRow),
    holidays: holidayRows.map(mapHolidayRow),
  };
}

export async function createMarketByAdmin(
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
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
  caller: AuthUser,
  id: string,
): Promise<{ deleted: true }> {
  assertAdmin(caller);
  const parsed = gameRateIdSchema.parse({ id });

  await db.delete(gameRatesTable).where(eq(gameRatesTable.id, parsed.id));

  return { deleted: true };
}
