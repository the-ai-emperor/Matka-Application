import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNull,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import type { AdminActor, AuthUser } from "@repo/auth/types";
import { processBetBonusesInTx } from "@repo/bonuses/server";
import { Err } from "@repo/core/errors";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import { gameRatesTable } from "@repo/database/schema/markets/game_rates/game_rates.table";
import {
  marketBetsTable,
  type MarketBetRow,
} from "@repo/database/schema/markets/market_bets/market_bets.table";
import { marketHolidaysTable } from "@repo/database/schema/markets/market_holidays/market_holidays.table";
import { marketResultsTable } from "@repo/database/schema/markets/market_results/market_results.table";
import { marketsTable } from "@repo/database/schema/markets/markets/markets.table";
import { appSettingsTable } from "@repo/database/schema/settings/app_settings/app_settings.table";
import { transactionsTable } from "@repo/database/schema/transactions/transactions/transactions.table";
import {
  buildAdminUserScopeCondition,
  db,
  getAdminUserDataScope,
  withTransaction,
} from "@repo/database/server";
import {
  betIdSchema,
  bidsOverviewSchema,
  listBetsSchema,
  placeBetsSchema,
  updateBetSchema,
  type BidsOverviewInput,
  type ListBetsInput,
  type PlaceBetItemInput,
  type PlaceBetsInput,
  type UpdateBetInput,
} from "../schemas";
import type {
  AdminBidsOverviewData,
  BetMarketSummary,
  BetSession,
  BetStats,
  BetUserSummary,
  GameRate,
  GameTurnoverItem,
  GameType,
  ListBetsResult,
  Market,
  MarketBetWithDetails,
  MarketHoliday,
  MarketResultSummary,
  PlaceBetsResult,
} from "../types";
import { getGameName } from "../utils/game-rates";
import { getCurrentIstTimeInfo } from "../utils/market-status";
import {
  ALL_220_PANNAS,
  ALL_DOUBLE_PANNAS,
  ALL_SINGLE_PANNAS,
  ALL_TRIPLE_PANNAS,
} from "../utils/panna-rules";
import { resolveEffectiveRate } from "../utils/rate-resolver";
import {
  getSessionAvailability,
  isPreOpenOnlyGame,
} from "../utils/session-timing";
import {
  lockAndVerifyBetWalletDelta,
  readBetWalletBalance,
  rethrowMappedDbError,
} from "./internal/bet-wallet-tx";

const SINGLE_PANNA_SET = new Set<string>(ALL_SINGLE_PANNAS);
const DOUBLE_PANNA_SET = new Set<string>(ALL_DOUBLE_PANNAS);
const TRIPLE_PANNA_SET = new Set<string>(ALL_TRIPLE_PANNAS);
const ALL_PANNA_SET = new Set<string>(ALL_220_PANNAS);

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

function normalizeTime(value: string): string {
  return value.length >= 5 ? value.slice(0, 5) : value;
}

function formatBetOptionLabel(
  gameName: string,
  session: string | null,
  primaryOption: string,
  secondaryOption: string | null,
): string {
  const sessionPart = session ? ` (${session.toUpperCase()})` : "";
  const optionPart = secondaryOption
    ? `${primaryOption} × ${secondaryOption}`
    : primaryOption;
  return `Market Bet: ${gameName}${sessionPart} - Option: ${optionPart}`;
}

function mapBetRow(
  row: MarketBetRow,
  user?: BetUserSummary | null,
  market?: BetMarketSummary | null,
  result?: MarketResultSummary | null,
): MarketBetWithDetails {
  return {
    id: row.id,
    authId: row.auth_id,
    marketId: row.market_id,
    gameType: row.game_type,
    gameName: getGameName(row.game_type),
    session: (row.session as BetSession | null) ?? null,
    primaryOption: row.primary_option,
    secondaryOption: row.secondary_option ?? null,
    amount: Number(row.amount),
    rateMultiplier: Number(row.rate_multiplier),
    potentialPayout: Number(row.potential_payout),
    winStatus: row.win_status,
    winAmount: Number(row.win_amount),
    betDate: row.bet_date,
    resultId: row.result_id ?? null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    user: user ?? null,
    market: market ?? null,
    result: result ?? null,
  };
}

function normalizeBetItem(
  gameType: GameType,
  defaultSession: BetSession | null | undefined,
  item: PlaceBetItemInput,
): {
  primaryOption: string;
  secondaryOption: string | null;
  session: BetSession | null;
  amount: number;
} {
  const primary = item.primaryOption.trim();
  const secondary = item.secondaryOption?.trim() || null;
  const resolvedSession = item.session ?? defaultSession ?? null;

  switch (gameType) {
    case "single_ank": {
      if (!/^[0-9]$/.test(primary)) {
        throw Err.validation(`Invalid Single Ank digit: ${primary}`);
      }
      if (resolvedSession !== "open" && resolvedSession !== "close") {
        throw Err.validation("Please choose an Open or Close session");
      }
      return {
        primaryOption: primary,
        secondaryOption: null,
        session: resolvedSession,
        amount: item.amount,
      };
    }
    case "jodi": {
      if (!/^[0-9]{2}$/.test(primary)) {
        throw Err.validation(`Invalid Jodi number: ${primary}`);
      }
      return {
        primaryOption: primary,
        secondaryOption: null,
        session: null,
        amount: item.amount,
      };
    }
    case "single_panna": {
      if (!SINGLE_PANNA_SET.has(primary)) {
        throw Err.validation(`Invalid Single Panna: ${primary}`);
      }
      if (resolvedSession !== "open" && resolvedSession !== "close") {
        throw Err.validation("Please choose an Open or Close session");
      }
      return {
        primaryOption: primary,
        secondaryOption: null,
        session: resolvedSession,
        amount: item.amount,
      };
    }
    case "double_panna": {
      if (!DOUBLE_PANNA_SET.has(primary)) {
        throw Err.validation(`Invalid Double Panna: ${primary}`);
      }
      if (resolvedSession !== "open" && resolvedSession !== "close") {
        throw Err.validation("Please choose an Open or Close session");
      }
      return {
        primaryOption: primary,
        secondaryOption: null,
        session: resolvedSession,
        amount: item.amount,
      };
    }
    case "triple_panna": {
      if (!TRIPLE_PANNA_SET.has(primary)) {
        throw Err.validation(`Invalid Triple Panna: ${primary}`);
      }
      if (resolvedSession !== "open" && resolvedSession !== "close") {
        throw Err.validation("Please choose an Open or Close session");
      }
      return {
        primaryOption: primary,
        secondaryOption: null,
        session: resolvedSession,
        amount: item.amount,
      };
    }
    case "half_sangam": {
      if (
        !/^[0-9]$/.test(primary) ||
        !secondary ||
        !ALL_PANNA_SET.has(secondary)
      ) {
        throw Err.validation("Invalid Half Sangam combination");
      }
      if (resolvedSession !== "open" && resolvedSession !== "close") {
        throw Err.validation(
          "Please choose an Open or Close mode for Half Sangam",
        );
      }
      return {
        primaryOption: primary,
        secondaryOption: secondary,
        session: resolvedSession,
        amount: item.amount,
      };
    }
    case "full_sangam": {
      if (
        !ALL_PANNA_SET.has(primary) ||
        !secondary ||
        !ALL_PANNA_SET.has(secondary)
      ) {
        throw Err.validation("Invalid Full Sangam panna combination");
      }
      return {
        primaryOption: primary,
        secondaryOption: secondary,
        session: null,
        amount: item.amount,
      };
    }
  }
}

function buildBetConditions(params: {
  authId?: string;
  marketId?: string;
  gameType?: GameType | "all";
  session?: BetSession | "all";
  winStatus?: ListBetsInput["winStatus"];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  includeUserSearch?: boolean;
}): SQL[] {
  const conditions: SQL[] = [];

  if (params.authId) {
    conditions.push(eq(marketBetsTable.auth_id, params.authId));
  }
  if (params.marketId && params.marketId !== "all") {
    conditions.push(eq(marketBetsTable.market_id, params.marketId));
  }
  if (params.gameType && params.gameType !== "all") {
    conditions.push(eq(marketBetsTable.game_type, params.gameType));
  }
  if (params.session && params.session !== "all") {
    conditions.push(eq(marketBetsTable.session, params.session));
  }
  if (params.winStatus && params.winStatus !== "all") {
    conditions.push(eq(marketBetsTable.win_status, params.winStatus));
  }

  let dateFrom = params.dateFrom?.trim() || undefined;
  let dateTo = params.dateTo?.trim() || undefined;
  if (dateFrom && dateTo && dateFrom > dateTo) {
    [dateFrom, dateTo] = [dateTo, dateFrom];
  }

  if (dateFrom && dateTo && dateFrom === dateTo) {
    conditions.push(eq(marketBetsTable.bet_date, dateFrom));
  } else {
    if (dateFrom) {
      conditions.push(gte(marketBetsTable.bet_date, dateFrom));
    }
    if (dateTo) {
      conditions.push(lte(marketBetsTable.bet_date, dateTo));
    }
  }

  const trimmed = params.search?.trim();
  if (trimmed) {
    const pattern = `%${trimmed}%`;
    const searchBranches: SQL[] = [
      ilike(marketBetsTable.primary_option, pattern),
      ilike(marketBetsTable.secondary_option, pattern),
      sql`${marketBetsTable.id}::text ILIKE ${pattern}`,
    ];

    if (/^[0-9]+$/.test(trimmed)) {
      const numericAmount = Number.parseInt(trimmed, 10);
      if (Number.isSafeInteger(numericAmount) && numericAmount > 0) {
        searchBranches.push(eq(marketBetsTable.amount, numericAmount));
      }
    }

    if (params.includeUserSearch) {
      searchBranches.push(ilike(authTable.name, pattern));
      searchBranches.push(ilike(authTable.phone, pattern));
    }
    searchBranches.push(ilike(marketsTable.name, pattern));

    const searchCond = or(...searchBranches);
    if (searchCond) conditions.push(searchCond);
  }

  return conditions;
}

function mapEmptyStats(): BetStats {
  return {
    totalCount: 0,
    totalStake: 0,
    totalWin: 0,
    potentialWinPayout: 0,
    pendingCount: 0,
    wonCount: 0,
    lostCount: 0,
    lossStake: 0,
    pendingStake: 0,
  };
}

async function queryBetStats(
  whereClause: SQL | undefined,
  joinAuth: boolean,
  joinMarkets: boolean = false,
): Promise<BetStats> {
  let query = db
    .select({
      totalCount: count(),
      totalStake: sql<number>`COALESCE(SUM(${marketBetsTable.amount}), 0)`,
      totalWin: sql<number>`COALESCE(SUM(${marketBetsTable.win_amount}), 0)`,
      potentialWinPayout: sql<number>`COALESCE(SUM(${marketBetsTable.potential_payout}) FILTER (WHERE ${marketBetsTable.win_status} = 'win'), 0)`,
      pendingCount: sql<number>`COUNT(*) FILTER (WHERE ${marketBetsTable.win_status} = 'pending')`,
      wonCount: sql<number>`COUNT(*) FILTER (WHERE ${marketBetsTable.win_status} = 'win')`,
      lostCount: sql<number>`COUNT(*) FILTER (WHERE ${marketBetsTable.win_status} = 'lost')`,
      lossStake: sql<number>`COALESCE(SUM(${marketBetsTable.amount}) FILTER (WHERE ${marketBetsTable.win_status} = 'lost'), 0)`,
      pendingStake: sql<number>`COALESCE(SUM(${marketBetsTable.amount}) FILTER (WHERE ${marketBetsTable.win_status} = 'pending'), 0)`,
    })
    .from(marketBetsTable)
    .$dynamic();

  if (joinAuth) {
    query = query.leftJoin(
      authTable,
      eq(marketBetsTable.auth_id, authTable.id),
    );
  }
  if (joinMarkets) {
    query = query.leftJoin(
      marketsTable,
      eq(marketBetsTable.market_id, marketsTable.id),
    );
  }

  const [row] = await query.where(whereClause);

  if (!row) return mapEmptyStats();

  return {
    totalCount: Number(row.totalCount ?? 0),
    totalStake: Number(row.totalStake ?? 0),
    totalWin: Number(row.totalWin ?? 0),
    potentialWinPayout: Number(row.potentialWinPayout ?? 0),
    pendingCount: Number(row.pendingCount ?? 0),
    wonCount: Number(row.wonCount ?? 0),
    lostCount: Number(row.lostCount ?? 0),
    lossStake: Number(row.lossStake ?? 0),
    pendingStake: Number(row.pendingStake ?? 0),
  };
}

/**
 * Places one or more bets atomically in PostgreSQL:
 * validates settings, user account, market status/holidays/timings, resolves
 * effective payout rate server-side, locks and deducts wallet balance, inserts
 * `market_bets` rows (`win_status = 'pending'`), and logs `transactions` (`kind = 'bet'`).
 */
export async function placeMarketBets(
  caller: AuthUser,
  input: PlaceBetsInput,
): Promise<PlaceBetsResult> {
  const parsed = placeBetsSchema.parse(input);
  const now = new Date();
  const { dateStr: todayIst } = getCurrentIstTimeInfo(now);

  const normalizedBets = parsed.bets.map((item) =>
    normalizeBetItem(parsed.gameType, parsed.session, item),
  );

  const totalAmount = normalizedBets.reduce((sum, b) => sum + b.amount, 0);
  if (totalAmount <= 0) {
    throw Err.validation("Total bet amount must be greater than zero.");
  }

  try {
    return await withTransaction(async (tx) => {
      const settingRows = await tx
        .select({
          slug: appSettingsTable.setting_slug,
          value: appSettingsTable.value,
          authId: appSettingsTable.auth_id,
        })
        .from(appSettingsTable)
        .where(
          and(
            inArray(appSettingsTable.setting_slug, [
              "maintenance_mode",
              "min_bid_rupees",
            ]),
            or(
              isNull(appSettingsTable.auth_id),
              eq(appSettingsTable.auth_id, caller.id),
            ),
          ),
        );

      const userRows = await tx
        .select({
          id: authTable.id,
          isActive: authTable.is_active,
        })
        .from(authTable)
        .where(eq(authTable.id, caller.id))
        .limit(1);

      const marketRows = await tx
        .select()
        .from(marketsTable)
        .where(
          and(
            eq(marketsTable.id, parsed.marketId),
            eq(marketsTable.is_deleted, false),
          ),
        )
        .limit(1);

      const holidayRows = await tx
        .select()
        .from(marketHolidaysTable)
        .where(
          and(
            eq(marketHolidaysTable.market_id, parsed.marketId),
            eq(marketHolidaysTable.date, todayIst),
          ),
        );

      const rateRows = await tx
        .select()
        .from(gameRatesTable)
        .where(
          and(
            eq(gameRatesTable.game_type, parsed.gameType),
            eq(gameRatesTable.is_deleted, false),
            eq(gameRatesTable.is_active, true),
            or(
              isNull(gameRatesTable.market_id),
              eq(gameRatesTable.market_id, parsed.marketId),
            ),
          ),
        );

      const resultRows = await tx
        .select()
        .from(marketResultsTable)
        .where(
          and(
            eq(marketResultsTable.market_id, parsed.marketId),
            eq(marketResultsTable.result_date, todayIst),
          ),
        )
        .limit(1);

      // Resolve user-overridden or global settings
      let maintenanceRaw: string | undefined;
      let minBidRaw: string | undefined;
      for (const s of settingRows) {
        if (s.slug === "maintenance_mode") {
          if (s.authId === caller.id || maintenanceRaw === undefined) {
            maintenanceRaw = s.value;
          }
        } else if (s.slug === "min_bid_rupees") {
          if (s.authId === caller.id || minBidRaw === undefined) {
            minBidRaw = s.value;
          }
        }
      }

      if (maintenanceRaw === "true" || maintenanceRaw === "1") {
        throw Err.forbidden(
          "Betting is temporarily paused for scheduled maintenance.",
        );
      }

      const parsedMinBid = Number(minBidRaw);
      const minBidRupees =
        Number.isFinite(parsedMinBid) && parsedMinBid > 0 ? parsedMinBid : 10;

      for (const bet of normalizedBets) {
        if (bet.amount < minBidRupees) {
          throw Err.validation(
            `Minimum bid amount per number is ₹${minBidRupees}.`,
          );
        }
      }

      const authRow = userRows[0];
      if (!authRow) {
        throw Err.unauthorized("User account not found.");
      }
      if (!authRow.isActive) {
        throw Err.forbidden(
          "Your account is in view-only mode and cannot place bets.",
        );
      }

      const marketRow = marketRows[0];
      if (!marketRow) {
        throw Err.notFound("Market not found or has been removed.");
      }

      const market: Market = {
        id: marketRow.id,
        name: marketRow.name,
        openingTime: normalizeTime(marketRow.opening_time),
        closingTime: normalizeTime(marketRow.closing_time),
        isActive: marketRow.is_active,
        isHoliday: marketRow.is_holiday,
        weeklyHolidays: Array.isArray(marketRow.weekly_holidays)
          ? marketRow.weekly_holidays
          : [],
        isDeleted: marketRow.is_deleted,
        createdAt: marketRow.created_at.toISOString(),
        updatedAt: marketRow.updated_at.toISOString(),
      };

      const holidays: MarketHoliday[] = holidayRows.map((h) => ({
        id: h.id,
        marketId: h.market_id,
        date: h.date,
        reason: h.reason,
        createdAt: h.created_at.toISOString(),
        updatedAt: h.updated_at.toISOString(),
      }));

      const todayResultRow = resultRows[0];
      const todayResultSummary: MarketResultSummary | null = todayResultRow
        ? {
            id: todayResultRow.id,
            halfResultAt: todayResultRow.half_result_at?.toISOString() ?? null,
            fullResultAt: todayResultRow.full_result_at?.toISOString() ?? null,
            openPanna: todayResultRow.open_panna ?? null,
            closePanna: todayResultRow.close_panna ?? null,
            openDigit: todayResultRow.open_digit ?? null,
            closeDigit: todayResultRow.close_digit ?? null,
            jodi: todayResultRow.jodi ?? null,
          }
        : null;

      if (todayResultSummary?.fullResultAt) {
        throw Err.validation(
          "Full result has already been declared for today. Betting is closed.",
        );
      }

      const availability = getSessionAvailability(
        market,
        holidays,
        now,
        todayResultSummary,
      );
      if (availability.isMarketClosed) {
        throw Err.validation(
          availability.reason || "Market is closed for today.",
        );
      }

      if (isPreOpenOnlyGame(parsed.gameType) && availability.openCutoffPassed) {
        throw Err.validation(
          todayResultSummary?.halfResultAt
            ? "Open result has been declared. Jodi and Sangam bets are closed for today."
            : "Jodi and Sangam bets can only be placed before market open time.",
        );
      }

      for (const bet of normalizedBets) {
        if (bet.session === "open" && !availability.isOpenAvailable) {
          throw Err.validation(
            "Open session is closed. Only Close session betting is available.",
          );
        }
        if (bet.session === "close" && !availability.isCloseAvailable) {
          throw Err.validation("Close session is closed for today.");
        }
      }

      const rates: GameRate[] = rateRows.map((r) => ({
        id: r.id,
        marketId: r.market_id,
        marketName: market.name,
        gameType: r.game_type,
        gameName: getGameName(r.game_type),
        baseValue: r.base_value,
        rateValue: r.rate_value,
        isFeatured: r.is_featured,
        isActive: r.is_active,
        isDeleted: r.is_deleted,
        description: null,
        createdAt: r.created_at.toISOString(),
        updatedAt: r.updated_at.toISOString(),
      }));

      const effectiveRate = resolveEffectiveRate(
        rates,
        parsed.gameType,
        market.id,
      );
      const rateMultiplier = effectiveRate.multiplier;
      const gameName = getGameName(parsed.gameType);

      // Lock wallet and verify sufficient balance before placing bets
      await lockAndVerifyBetWalletDelta(tx, caller.id, -totalAmount);

      // Single batch insert into market_bets
      const insertedBets = await tx
        .insert(marketBetsTable)
        .values(
          normalizedBets.map((bet) => ({
            auth_id: caller.id,
            market_id: market.id,
            game_type: parsed.gameType,
            session: bet.session,
            primary_option: bet.primaryOption,
            secondary_option: bet.secondaryOption,
            amount: bet.amount,
            rate_multiplier: rateMultiplier,
            potential_payout: Math.round(bet.amount * rateMultiplier),
            win_status: "pending" as const,
            win_amount: 0,
            bet_date: todayIst,
          })),
        )
        .returning({
          id: marketBetsTable.id,
          amount: marketBetsTable.amount,
          potential_payout: marketBetsTable.potential_payout,
          session: marketBetsTable.session,
          primary_option: marketBetsTable.primary_option,
          secondary_option: marketBetsTable.secondary_option,
        });

      // Single batch insert into transactions ledger
      await tx.insert(transactionsTable).values(
        insertedBets.map((bet) => ({
          auth_id: caller.id,
          amount: Number(bet.amount),
          kind: "bet" as const,
          status: "success" as const,
          note: formatBetOptionLabel(
            gameName,
            bet.session,
            bet.primary_option,
            bet.secondary_option,
          ),
          system_note: `${market.name} bet slip placed`,
          ref_id: bet.id,
          is_automatic: true,
        })),
      );

      const bonusOutcome = await processBetBonusesInTx(tx, {
        authId: caller.id,
        marketId: market.id,
        insertedBets: insertedBets.map((b) => ({
          id: b.id,
          amount: Number(b.amount),
        })),
      });

      const finalBalance =
        bonusOutcome.newBalance ?? (await readBetWalletBalance(tx, caller.id));

      const totalPotentialPayout = insertedBets.reduce(
        (sum, b) => sum + Number(b.potential_payout),
        0,
      );

      return {
        success: true,
        betCount: insertedBets.length,
        totalAmount,
        totalPotentialPayout,
        newBalance: finalBalance,
      };
    });
  } catch (err) {
    rethrowMappedDbError(err);
  }
}

export async function listUserBets(
  caller: AuthUser,
  input: Omit<ListBetsInput, "authId"> = {},
): Promise<ListBetsResult> {
  const parsed = listBetsSchema.parse(input);
  const page = parsed.page ?? 1;
  const limit = parsed.limit ?? 30;
  const offset = (page - 1) * limit;

  const conditions = buildBetConditions({
    authId: caller.id,
    marketId: parsed.marketId,
    gameType: parsed.gameType,
    session: parsed.session,
    winStatus: parsed.winStatus,
    dateFrom: parsed.dateFrom,
    dateTo: parsed.dateTo,
    search: parsed.search,
    includeUserSearch: false,
  });

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const hasSearch = Boolean(parsed.search?.trim());

  const [rows, stats] = await Promise.all([
    db
      .select({
        bet: marketBetsTable,
        market: {
          id: marketsTable.id,
          name: marketsTable.name,
          opening_time: marketsTable.opening_time,
          closing_time: marketsTable.closing_time,
        },
      })
      .from(marketBetsTable)
      .leftJoin(marketsTable, eq(marketBetsTable.market_id, marketsTable.id))
      .where(whereClause)
      .orderBy(desc(marketBetsTable.updated_at), desc(marketBetsTable.id))
      .limit(limit)
      .offset(offset),
    queryBetStats(whereClause, false, hasSearch),
  ]);

  return {
    bets: rows.map((row) =>
      mapBetRow(
        row.bet,
        null,
        row.market
          ? {
              id: row.market.id,
              name: row.market.name,
              openingTime: normalizeTime(row.market.opening_time),
              closingTime: normalizeTime(row.market.closing_time),
            }
          : null,
      ),
    ),
    total: stats.totalCount,
    stats,
  };
}

export async function listBetsForAdmin(
  caller: AdminActor,
  input: ListBetsInput = {},
): Promise<ListBetsResult> {
  assertAdmin(caller);
  const parsed = listBetsSchema.parse(input);
  const page = parsed.page ?? 1;
  const limit = parsed.limit ?? 25;
  const offset = (page - 1) * limit;

  const hasSearch = Boolean(parsed.search?.trim());
  const conditions = buildBetConditions({
    authId: parsed.authId,
    marketId: parsed.marketId,
    gameType: parsed.gameType,
    session: parsed.session,
    winStatus: parsed.winStatus,
    dateFrom: parsed.dateFrom,
    dateTo: parsed.dateTo,
    search: parsed.search,
    includeUserSearch: true,
  });

  const scope = parsed.authId ? "both" : await getAdminUserDataScope();
  const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
  if (scopeCond) {
    conditions.push(scopeCond);
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortCol =
    parsed.sortBy === "amount"
      ? marketBetsTable.amount
      : parsed.sortBy === "game_type"
        ? marketBetsTable.game_type
        : parsed.sortBy === "win_status"
          ? marketBetsTable.win_status
          : parsed.sortBy === "updated_at"
            ? marketBetsTable.updated_at
            : marketBetsTable.created_at;

  const primaryOrder =
    parsed.sortOrder === "asc" ? asc(sortCol) : desc(sortCol);

  const orderByArgs =
    !parsed.sortBy || parsed.sortBy === "created_at"
      ? [
          primaryOrder,
          asc(marketBetsTable.primary_option),
          asc(marketBetsTable.secondary_option),
          desc(marketBetsTable.id),
        ]
      : [primaryOrder, desc(marketBetsTable.id)];

  const [rows, stats] = await Promise.all([
    db
      .select({
        bet: marketBetsTable,
        user: {
          id: authTable.id,
          name: authTable.name,
          phone: authTable.phone,
          is_active: authTable.is_active,
        },
        market: {
          id: marketsTable.id,
          name: marketsTable.name,
          opening_time: marketsTable.opening_time,
          closing_time: marketsTable.closing_time,
        },
        result: {
          id: marketResultsTable.id,
          half_result_at: marketResultsTable.half_result_at,
          full_result_at: marketResultsTable.full_result_at,
          open_panna: marketResultsTable.open_panna,
          close_panna: marketResultsTable.close_panna,
          open_digit: marketResultsTable.open_digit,
          close_digit: marketResultsTable.close_digit,
          jodi: marketResultsTable.jodi,
        },
      })
      .from(marketBetsTable)
      .leftJoin(authTable, eq(marketBetsTable.auth_id, authTable.id))
      .leftJoin(marketsTable, eq(marketBetsTable.market_id, marketsTable.id))
      .leftJoin(
        marketResultsTable,
        eq(marketBetsTable.result_id, marketResultsTable.id),
      )
      .where(whereClause)
      .orderBy(...orderByArgs)
      .limit(limit)
      .offset(offset),
    queryBetStats(whereClause, hasSearch || scope !== "both", hasSearch),
  ]);

  return {
    bets: rows.map((row) =>
      mapBetRow(
        row.bet,
        row.user
          ? {
              id: row.user.id,
              name: row.user.name,
              phone: row.user.phone,
              isActive: row.user.is_active,
            }
          : null,
        row.market
          ? {
              id: row.market.id,
              name: row.market.name,
              openingTime: normalizeTime(row.market.opening_time),
              closingTime: normalizeTime(row.market.closing_time),
            }
          : null,
        row.result
          ? {
              id: row.result.id,
              halfResultAt: row.result.half_result_at?.toISOString() ?? null,
              fullResultAt: row.result.full_result_at?.toISOString() ?? null,
              openPanna: row.result.open_panna ?? null,
              closePanna: row.result.close_panna ?? null,
              openDigit: row.result.open_digit ?? null,
              closeDigit: row.result.close_digit ?? null,
              jodi: row.result.jodi ?? null,
            }
          : null,
      ),
    ),
    total: stats.totalCount,
    stats,
  };
}

export async function getAdminBidsOverview(
  caller: AdminActor,
  input: BidsOverviewInput = {},
): Promise<AdminBidsOverviewData> {
  assertAdmin(caller);
  const parsed = bidsOverviewSchema.parse(input);

  const scope = await getAdminUserDataScope();
  const conditions = buildBetConditions({
    dateFrom: parsed.dateFrom,
    dateTo: parsed.dateTo,
  });
  const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
  if (scopeCond) {
    conditions.push(scopeCond);
  }
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [stats, turnoverRows] = await Promise.all([
    queryBetStats(whereClause, scope !== "both"),
    db
      .select({
        gameType: marketBetsTable.game_type,
        bidsCount: count(),
        totalAmount: sql<number>`COALESCE(SUM(${marketBetsTable.amount}), 0)`,
      })
      .from(marketBetsTable)
      .leftJoin(authTable, eq(marketBetsTable.auth_id, authTable.id))
      .where(whereClause)
      .groupBy(marketBetsTable.game_type)
      .orderBy(desc(sql`COALESCE(SUM(${marketBetsTable.amount}), 0)`)),
  ]);

  const turnover: GameTurnoverItem[] = turnoverRows.map((row) => ({
    gameType: row.gameType,
    gameName: getGameName(row.gameType),
    bidsCount: Number(row.bidsCount ?? 0),
    totalAmount: Number(row.totalAmount ?? 0),
  }));

  return { stats, turnover };
}

export async function getBetByIdForAdmin(
  caller: AdminActor,
  id: string,
): Promise<MarketBetWithDetails | null> {
  assertAdmin(caller);
  const parsed = betIdSchema.parse({ id });

  const [row] = await db
    .select({
      bet: marketBetsTable,
      user: {
        id: authTable.id,
        name: authTable.name,
        phone: authTable.phone,
        is_active: authTable.is_active,
      },
      market: {
        id: marketsTable.id,
        name: marketsTable.name,
        opening_time: marketsTable.opening_time,
        closing_time: marketsTable.closing_time,
      },
      result: {
        id: marketResultsTable.id,
        half_result_at: marketResultsTable.half_result_at,
        full_result_at: marketResultsTable.full_result_at,
        open_panna: marketResultsTable.open_panna,
        close_panna: marketResultsTable.close_panna,
        open_digit: marketResultsTable.open_digit,
        close_digit: marketResultsTable.close_digit,
        jodi: marketResultsTable.jodi,
      },
    })
    .from(marketBetsTable)
    .leftJoin(authTable, eq(marketBetsTable.auth_id, authTable.id))
    .leftJoin(marketsTable, eq(marketBetsTable.market_id, marketsTable.id))
    .leftJoin(
      marketResultsTable,
      eq(marketBetsTable.result_id, marketResultsTable.id),
    )
    .where(eq(marketBetsTable.id, parsed.id))
    .limit(1);

  if (!row) return null;

  return mapBetRow(
    row.bet,
    row.user
      ? {
          id: row.user.id,
          name: row.user.name,
          phone: row.user.phone,
          isActive: row.user.is_active,
        }
      : null,
    row.market
      ? {
          id: row.market.id,
          name: row.market.name,
          openingTime: normalizeTime(row.market.opening_time),
          closingTime: normalizeTime(row.market.closing_time),
        }
      : null,
    row.result
      ? {
          id: row.result.id,
          halfResultAt: row.result.half_result_at?.toISOString() ?? null,
          fullResultAt: row.result.full_result_at?.toISOString() ?? null,
          openPanna: row.result.open_panna ?? null,
          closePanna: row.result.close_panna ?? null,
          openDigit: row.result.open_digit ?? null,
          closeDigit: row.result.close_digit ?? null,
          jodi: row.result.jodi ?? null,
        }
      : null,
  );
}

export async function updateBetByAdmin(
  caller: AdminActor,
  input: UpdateBetInput,
): Promise<MarketBetWithDetails> {
  assertAdmin(caller);
  const parsed = updateBetSchema.parse(input);

  try {
    const updatedId = await withTransaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(marketBetsTable)
        .where(eq(marketBetsTable.id, parsed.id))
        .for("update")
        .limit(1);

      if (!existing) {
        throw Err.notFound("Bet not found");
      }

      const nextAmount =
        parsed.amount !== undefined ? parsed.amount : Number(existing.amount);
      const nextSession =
        parsed.session !== undefined ? parsed.session : existing.session;
      const nextPrimary =
        parsed.primaryOption !== undefined
          ? parsed.primaryOption
          : existing.primary_option;
      const nextSecondary =
        parsed.secondaryOption !== undefined
          ? parsed.secondaryOption || null
          : existing.secondary_option;
      const nextWinStatus =
        parsed.winStatus !== undefined ? parsed.winStatus : existing.win_status;
      const nextWinAmount =
        parsed.winAmount !== undefined
          ? parsed.winAmount
          : nextWinStatus === "win"
            ? Number(existing.win_amount)
            : 0;

      const gameName = getGameName(existing.game_type);

      // 1. Stake adjustment on pending bet
      if (
        existing.win_status === "pending" &&
        nextAmount !== Number(existing.amount)
      ) {
        const diff = nextAmount - Number(existing.amount);
        if (diff > 0) {
          await lockAndVerifyBetWalletDelta(tx, existing.auth_id, -diff);
          await tx.insert(transactionsTable).values({
            auth_id: existing.auth_id,
            amount: diff,
            kind: "bet",
            status: "success",
            note: `Market Bet Stake Increased: ${gameName}`,
            system_note: "Stake adjustment by admin",
            ref_id: existing.id,
            is_automatic: true,
          });
        } else {
          const refund = Math.abs(diff);
          await lockAndVerifyBetWalletDelta(tx, existing.auth_id, refund);
          await tx.insert(transactionsTable).values({
            auth_id: existing.auth_id,
            amount: refund,
            kind: "bet_refund",
            status: "success",
            note: `Market Bet Stake Reduced: ${gameName}`,
            system_note: "Stake adjustment refund by admin",
            ref_id: existing.id,
            is_automatic: true,
          });
        }
      }

      // 2. Status transition from pending -> win
      if (
        existing.win_status === "pending" &&
        nextWinStatus === "win" &&
        nextWinAmount > 0
      ) {
        const [existingWinTx] = await tx
          .select({ id: transactionsTable.id })
          .from(transactionsTable)
          .where(
            and(
              eq(transactionsTable.ref_id, existing.id),
              eq(transactionsTable.kind, "bet_win"),
            ),
          )
          .limit(1);

        if (!existingWinTx) {
          await lockAndVerifyBetWalletDelta(
            tx,
            existing.auth_id,
            nextWinAmount,
          );
          await tx.insert(transactionsTable).values({
            auth_id: existing.auth_id,
            amount: nextWinAmount,
            kind: "bet_win",
            status: "success",
            note: `Market Win: ${gameName}${nextSession ? ` (${nextSession.toUpperCase()})` : ""} - ${nextPrimary}${nextSecondary ? ` × ${nextSecondary}` : ""}`,
            system_note: "Market win payout",
            ref_id: existing.id,
            is_automatic: true,
          });
        }
      }

      // 3. Status transition from pending -> refunded / cancelled
      if (
        existing.win_status === "pending" &&
        (nextWinStatus === "refunded" || nextWinStatus === "cancelled")
      ) {
        const [existingRefundTx] = await tx
          .select({ id: transactionsTable.id })
          .from(transactionsTable)
          .where(
            and(
              eq(transactionsTable.ref_id, existing.id),
              eq(transactionsTable.kind, "bet_refund"),
            ),
          )
          .limit(1);

        if (!existingRefundTx) {
          await lockAndVerifyBetWalletDelta(tx, existing.auth_id, nextAmount);
          await tx.insert(transactionsTable).values({
            auth_id: existing.auth_id,
            amount: nextAmount,
            kind: "bet_refund",
            status: "success",
            note: `Market Bet Refund: ${gameName} - Cancelled/Refunded`,
            system_note: "Market bet cancelled by admin",
            ref_id: existing.id,
            is_automatic: true,
          });
        }
      }

      const nextPotentialPayout = Math.round(
        nextAmount * Number(existing.rate_multiplier),
      );

      await tx
        .update(marketBetsTable)
        .set({
          amount: nextAmount,
          potential_payout: nextPotentialPayout,
          session: nextSession,
          primary_option: nextPrimary,
          secondary_option: nextSecondary,
          win_status: nextWinStatus,
          win_amount: nextWinAmount,
          updated_at: new Date(),
        })
        .where(eq(marketBetsTable.id, existing.id));

      return existing.id;
    });

    const enriched = await getBetByIdForAdmin(caller, updatedId);
    if (!enriched) throw Err.notFound("Bet not found");
    return enriched;
  } catch (err) {
    rethrowMappedDbError(err);
  }
}

export async function deleteBetByAdmin(
  caller: AdminActor,
  id: string,
): Promise<{ id: string }> {
  assertAdmin(caller);
  const parsed = betIdSchema.parse({ id });

  try {
    return await withTransaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(marketBetsTable)
        .where(eq(marketBetsTable.id, parsed.id))
        .for("update")
        .limit(1);

      if (!existing) {
        throw Err.notFound("Bet not found");
      }

      if (existing.win_status === "pending") {
        const refundAmount = Number(existing.amount);
        const gameName = getGameName(existing.game_type);
        await lockAndVerifyBetWalletDelta(tx, existing.auth_id, refundAmount);
        await tx.insert(transactionsTable).values({
          auth_id: existing.auth_id,
          amount: refundAmount,
          kind: "bet_refund",
          status: "success",
          note: `Market Bet Refund: ${gameName} (Bet Removed)`,
          system_note: "Market bet removed by admin",
          ref_id: existing.id,
          is_automatic: true,
        });
      }

      const [deleted] = await tx
        .delete(marketBetsTable)
        .where(eq(marketBetsTable.id, parsed.id))
        .returning({ id: marketBetsTable.id });

      if (!deleted) {
        throw Err.notFound("Bet not found");
      }

      return deleted;
    });
  } catch (err) {
    rethrowMappedDbError(err);
  }
}
