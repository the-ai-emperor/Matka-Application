import "server-only";
import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import type { AdminActor } from "@repo/auth/types";
import { Err } from "@repo/core/errors";
import { walletTable } from "@repo/database/schema/auth/wallet/wallet.table";
import { marketBetsTable } from "@repo/database/schema/markets/market_bets/market_bets.table";
import {
  marketResultsTable,
  type MarketResultRow,
} from "@repo/database/schema/markets/market_results/market_results.table";
import {
  marketsTable,
  type MarketRow,
} from "@repo/database/schema/markets/markets/markets.table";
import { transactionsTable } from "@repo/database/schema/transactions/transactions/transactions.table";
import {
  db,
  getAdminUserDataScope,
  withTransaction,
} from "@repo/database/server";
import { rethrowMappedDbError } from "./internal/bet-wallet-tx";
import {
  declareMarketResultSchema,
  deleteMarketResultSchema,
  marketChartResultsSchema,
  previewMarketResultSchema,
  resultByDateSchema,
  resultDetailsSchema,
  resultForMarketSchema,
  resultIdSchema,
  type DeclareMarketResultInput,
  type MarketChartResultsInput,
  type PreviewMarketResultInput,
  type ResultDetailsInput,
} from "../schemas";
import type {
  BetSession,
  DeclareResultResponse,
  DeleteResultResponse,
  GameType,
  Market,
  MarketResult,
  MarketDailyStatItem,
  PreviewEvaluatedBet,
  PreviewResultResponse,
  PreviewResultStats,
  PreviewSimulatedStatus,
  ResultDetailsResponse,
  ResultsListDateSummary,
  WinningStatus,
} from "../types";
import { getGameName } from "../utils/game-rates";
import { isCanonicalPanna } from "../utils/panna-rules";
import { deriveResultDigits } from "../utils/result-helpers";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

function toIsoStringOrNull(
  value: Date | string | null | undefined,
): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString();
}

function normalizeTime(value: string): string {
  return value.length >= 5 ? value.slice(0, 5) : value;
}

export function mapMarketResultRow(row: MarketResultRow): MarketResult {
  return {
    id: row.id,
    marketId: row.market_id,
    resultDate: row.result_date,
    openPanna: row.open_panna ?? null,
    closePanna: row.close_panna ?? null,
    openDigit: row.open_digit ?? null,
    closeDigit: row.close_digit ?? null,
    jodi: row.jodi ?? null,
    halfResultAt: toIsoStringOrNull(row.half_result_at),
    fullResultAt: toIsoStringOrNull(row.full_result_at),
    createdAt: toIsoStringOrNull(row.created_at) ?? new Date().toISOString(),
    updatedAt: toIsoStringOrNull(row.updated_at) ?? new Date().toISOString(),
  };
}

function mapMarketRow(row: MarketRow): Market {
  return {
    id: row.id,
    name: row.name,
    openingTime: normalizeTime(row.opening_time),
    closingTime: normalizeTime(row.closing_time),
    isActive: row.is_active,
    isHoliday: row.is_holiday,
    weeklyHolidays: Array.isArray(row.weekly_holidays)
      ? (row.weekly_holidays as Market["weeklyHolidays"])
      : [],
    isDeleted: row.is_deleted,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

interface RawStatsRow {
  total_bets_count: string | number;
  total_inflow: string | number;
  total_payout: string | number;
  winning_bets_count: string | number;
  losing_bets_count: string | number;
  pending_bets_count: string | number;
  affected_users_count: string | number;
}

interface RawEvaluatedBetRow {
  id: string;
  auth_id: string;
  user_name: string | null;
  user_phone: string | null;
  game_type: GameType;
  session: BetSession | null;
  primary_option: string;
  secondary_option: string | null;
  amount: string | number;
  potential_payout: string | number;
  win_status: WinningStatus;
  win_amount: string | number;
  simulated_status: PreviewSimulatedStatus;
  bet_date: string;
  created_at: Date | string;
}

function mapStatsRow(row?: RawStatsRow | null): PreviewResultStats {
  return {
    totalBetsCount: Number(row?.total_bets_count ?? 0),
    totalInflow: Number(row?.total_inflow ?? 0),
    totalPayout: Number(row?.total_payout ?? 0),
    winningBetsCount: Number(row?.winning_bets_count ?? 0),
    losingBetsCount: Number(row?.losing_bets_count ?? 0),
    pendingBetsCount: Number(row?.pending_bets_count ?? 0),
    affectedUsersCount: Number(row?.affected_users_count ?? 0),
  };
}

function mapEvaluatedBetRow(row: RawEvaluatedBetRow): PreviewEvaluatedBet {
  return {
    id: row.id,
    authId: row.auth_id,
    userName: row.user_name ?? "Unknown User",
    userPhone: row.user_phone ?? "",
    gameType: row.game_type,
    gameName: getGameName(row.game_type),
    session: row.session ?? null,
    primaryOption: row.primary_option,
    secondaryOption: row.secondary_option ?? null,
    amount: Number(row.amount),
    potentialPayout: Number(row.potential_payout),
    winStatus: row.win_status,
    winAmount: Number(row.win_amount),
    simulatedStatus: row.simulated_status,
    betDate: row.bet_date,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

export async function getResultsByDate(
  caller: AdminActor,
  resultDate: string,
): Promise<MarketResult[]> {
  assertAdmin(caller);
  const parsed = resultByDateSchema.parse({ resultDate });

  const rows = await db
    .select()
    .from(marketResultsTable)
    .where(eq(marketResultsTable.result_date, parsed.resultDate));

  return rows.map(mapMarketResultRow);
}

export async function getResultForMarket(
  caller: AdminActor,
  marketId: string,
  resultDate: string,
): Promise<MarketResult | null> {
  assertAdmin(caller);
  const parsed = resultForMarketSchema.parse({ marketId, resultDate });

  const [row] = await db
    .select()
    .from(marketResultsTable)
    .where(
      and(
        eq(marketResultsTable.market_id, parsed.marketId),
        eq(marketResultsTable.result_date, parsed.resultDate),
      ),
    )
    .limit(1);

  return row ? mapMarketResultRow(row) : null;
}

export async function getResultById(
  caller: AdminActor,
  resultId: string,
): Promise<MarketResult | null> {
  assertAdmin(caller);
  const parsed = resultIdSchema.parse({ resultId });

  const [row] = await db
    .select()
    .from(marketResultsTable)
    .where(eq(marketResultsTable.id, parsed.resultId))
    .limit(1);

  return row ? mapMarketResultRow(row) : null;
}

export async function getResultsListDateSummary(
  caller: AdminActor,
  resultDate: string,
): Promise<ResultsListDateSummary> {
  assertAdmin(caller);
  const parsed = resultByDateSchema.parse({ resultDate });
  const scope = await getAdminUserDataScope();
  const scopeFilterSql =
    scope === "both" ? sql`` : sql`AND a.user_type = ${scope}`;

  const [resultRows, aggResult] = await Promise.all([
    db
      .select()
      .from(marketResultsTable)
      .where(eq(marketResultsTable.result_date, parsed.resultDate)),
    db.execute<{
      market_id: string;
      bets_count: string | number;
      inflow: string | number;
      payout: string | number;
      users_count: string | number;
      global_unique_users?: string | number;
    }>(sql`
      SELECT
        b.market_id,
        COUNT(*)::int AS bets_count,
        COALESCE(SUM(b.amount), 0)::bigint AS inflow,
        COALESCE(SUM(CASE WHEN b.win_status = 'win' THEN b.win_amount ELSE 0 END), 0)::bigint AS payout,
        COUNT(DISTINCT b.auth_id)::int AS users_count
      FROM market_bets b
      LEFT JOIN auth a ON a.id = b.auth_id
      WHERE b.bet_date = ${parsed.resultDate}::date
        ${scopeFilterSql}
      GROUP BY b.market_id
    `),
  ]);

  const uniqueRes = await db.execute<{ unique_users: string | number }>(sql`
    SELECT COUNT(DISTINCT b.auth_id)::int AS unique_users
    FROM market_bets b
    LEFT JOIN auth a ON a.id = b.auth_id
    WHERE b.bet_date = ${parsed.resultDate}::date
      ${scopeFilterSql}
  `);

  const statsMap: Record<string, MarketDailyStatItem> = {};
  let totalBets = 0;
  let totalInflow = 0;
  let totalPayout = 0;

  for (const row of aggResult.rows) {
    const betsCount = Number(row.bets_count ?? 0);
    const inflow = Number(row.inflow ?? 0);
    const payout = Number(row.payout ?? 0);
    const usersCount = Number(row.users_count ?? 0);
    statsMap[row.market_id] = { betsCount, inflow, payout, usersCount };
    totalBets += betsCount;
    totalInflow += inflow;
    totalPayout += payout;
  }

  return {
    results: resultRows.map(mapMarketResultRow),
    totalBets,
    totalInflow,
    totalPayout,
    uniqueUsers: Number(uniqueRes.rows[0]?.unique_users ?? 0),
    statsMap,
  };
}

export async function getMarketChartResults(
  input: MarketChartResultsInput,
): Promise<{ market: Market | null; results: MarketResult[] }> {
  const parsed = marketChartResultsSchema.parse(input);
  const limitCount = parsed.days ?? 120;

  const [[marketRow], resultRows] = await Promise.all([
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
      .from(marketResultsTable)
      .where(eq(marketResultsTable.market_id, parsed.marketId))
      .orderBy(desc(marketResultsTable.result_date))
      .limit(limitCount),
  ]);

  return {
    market: marketRow ? mapMarketRow(marketRow) : null,
    results: resultRows.map(mapMarketResultRow),
  };
}

/**
 * High-speed single-CTE server preview: evaluates all pending bets matching
 * (marketId, resultDate) in PostgreSQL in one query without mutating any state.
 */
export async function previewMarketResult(
  caller: AdminActor,
  input: PreviewMarketResultInput,
): Promise<PreviewResultResponse> {
  assertAdmin(caller);
  const parsed = previewMarketResultSchema.parse(input);

  const [marketRow] = await db
    .select({ id: marketsTable.id })
    .from(marketsTable)
    .where(
      and(
        eq(marketsTable.id, parsed.marketId),
        eq(marketsTable.is_deleted, false),
      ),
    )
    .limit(1);

  if (!marketRow) {
    throw Err.notFound("Market not found or has been removed.");
  }

  const openPanna = parsed.openPanna?.trim() || null;
  const closePanna = parsed.closePanna?.trim() || null;
  const { openDigit, closeDigit, jodi } = deriveResultDigits(
    openPanna,
    closePanna,
  );
  const filter = parsed.filter ?? "all";
  const searchTerm = (parsed.search ?? "").trim().toLowerCase();
  const limit = parsed.limit ?? 25;
  const page = parsed.page ?? 1;
  const offset = (Math.max(1, page) - 1) * limit;
  const scope = await getAdminUserDataScope();
  const scopeFilterSql =
    scope === "both" ? sql`` : sql`AND a.user_type = ${scope}`;

  const queryResult = await db.execute<{
    payload: {
      stats: RawStatsRow;
      total_filtered: number | string;
      bets: RawEvaluatedBetRow[];
    };
  }>(sql`
    WITH evaluated_bets AS (
      SELECT
        b.id,
        b.auth_id,
        a.name AS user_name,
        a.phone AS user_phone,
        b.game_type,
        b.session,
        b.primary_option,
        b.secondary_option,
        b.amount,
        b.potential_payout,
        b.win_status,
        b.win_amount,
        b.bet_date::text AS bet_date,
        b.created_at,
        CASE
          WHEN b.session = 'open' AND b.game_type = 'single_ank' THEN
            CASE
              WHEN ${openDigit}::text IS NULL THEN 'unknown'
              WHEN b.primary_option = ${openDigit}::text THEN 'win'
              ELSE 'lost'
            END
          WHEN b.session = 'open' AND b.game_type IN ('single_panna', 'double_panna', 'triple_panna') THEN
            CASE
              WHEN ${openPanna}::text IS NULL THEN 'unknown'
              WHEN b.primary_option = ${openPanna}::text THEN 'win'
              ELSE 'lost'
            END
          WHEN b.session = 'close' AND b.game_type = 'single_ank' THEN
            CASE
              WHEN ${closeDigit}::text IS NULL THEN 'unknown'
              WHEN b.primary_option = ${closeDigit}::text THEN 'win'
              ELSE 'lost'
            END
          WHEN b.session = 'close' AND b.game_type IN ('single_panna', 'double_panna', 'triple_panna') THEN
            CASE
              WHEN ${closePanna}::text IS NULL THEN 'unknown'
              WHEN b.primary_option = ${closePanna}::text THEN 'win'
              ELSE 'lost'
            END
          WHEN b.game_type = 'half_sangam' THEN
            CASE
              WHEN ${openPanna}::text IS NULL OR ${closePanna}::text IS NULL OR ${openDigit}::text IS NULL OR ${closeDigit}::text IS NULL THEN 'unknown'
              WHEN b.session = 'open' THEN
                CASE WHEN b.primary_option = ${openDigit}::text AND b.secondary_option = ${closePanna}::text THEN 'win' ELSE 'lost' END
              WHEN b.session = 'close' THEN
                CASE WHEN b.primary_option = ${closeDigit}::text AND b.secondary_option = ${openPanna}::text THEN 'win' ELSE 'lost' END
              ELSE 'unknown'
            END
          WHEN b.game_type = 'jodi' THEN
            CASE
              WHEN ${jodi}::text IS NULL THEN 'unknown'
              WHEN b.primary_option = ${jodi}::text THEN 'win'
              ELSE 'lost'
            END
          WHEN b.game_type = 'full_sangam' THEN
            CASE
              WHEN ${openPanna}::text IS NULL OR ${closePanna}::text IS NULL THEN 'unknown'
              WHEN b.primary_option = ${openPanna}::text AND b.secondary_option = ${closePanna}::text THEN 'win' ELSE 'lost'
            END
          ELSE 'unknown'
        END AS simulated_status
      FROM market_bets b
      LEFT JOIN auth a ON a.id = b.auth_id
      WHERE b.market_id = ${parsed.marketId}::uuid
        AND b.bet_date = ${parsed.resultDate}::date
        AND b.win_status = 'pending'
        ${scopeFilterSql}
    ),
    stats AS (
      SELECT
        COUNT(*)::int AS total_bets_count,
        COALESCE(SUM(amount), 0)::bigint AS total_inflow,
        COALESCE(SUM(CASE WHEN simulated_status = 'win' THEN potential_payout ELSE 0 END), 0)::bigint AS total_payout,
        COUNT(*) FILTER (WHERE simulated_status = 'win')::int AS winning_bets_count,
        COUNT(*) FILTER (WHERE simulated_status = 'lost')::int AS losing_bets_count,
        COUNT(*) FILTER (WHERE simulated_status = 'unknown')::int AS pending_bets_count,
        COUNT(DISTINCT auth_id)::int AS affected_users_count
      FROM evaluated_bets
    ),
    filtered_bets AS (
      SELECT *
      FROM evaluated_bets eb
      WHERE (${filter}::text = 'all' OR eb.simulated_status = ${filter}::text)
        AND (
          ${searchTerm}::text = ''
          OR lower(eb.primary_option) LIKE '%' || ${searchTerm}::text || '%'
          OR lower(COALESCE(eb.secondary_option, '')) LIKE '%' || ${searchTerm}::text || '%'
          OR lower(COALESCE(eb.user_name, '')) LIKE '%' || ${searchTerm}::text || '%'
          OR lower(COALESCE(eb.user_phone, '')) LIKE '%' || ${searchTerm}::text || '%'
        )
    ),
    filtered_count AS (
      SELECT COUNT(*)::int AS total FROM filtered_bets
    ),
    paged_bets AS (
      SELECT *
      FROM filtered_bets
      ORDER BY
        CASE simulated_status WHEN 'win' THEN 1 WHEN 'lost' THEN 2 ELSE 3 END,
        created_at DESC
      LIMIT ${limit}::int
      OFFSET ${offset}::int
    )
    SELECT json_build_object(
      'stats', (SELECT row_to_json(stats) FROM stats),
      'total_filtered', (SELECT total FROM filtered_count),
      'bets', COALESCE((SELECT json_agg(row_to_json(pb)) FROM paged_bets pb), '[]'::json)
    ) AS payload
  `);

  const payload = queryResult.rows[0]?.payload;

  return {
    stats: mapStatsRow(payload?.stats),
    totalFiltered: Number(payload?.total_filtered ?? 0),
    bets: (payload?.bets ?? []).map(mapEvaluatedBetRow),
  };
}

export async function getResultDetailsForAdmin(
  caller: AdminActor,
  input: ResultDetailsInput,
): Promise<ResultDetailsResponse | null> {
  assertAdmin(caller);
  const parsed = resultDetailsSchema.parse(input);

  const [resultRow] = await db
    .select()
    .from(marketResultsTable)
    .where(eq(marketResultsTable.id, parsed.resultId))
    .limit(1);

  if (!resultRow) {
    return null;
  }

  const [marketRow] = await db
    .select()
    .from(marketsTable)
    .where(eq(marketsTable.id, resultRow.market_id))
    .limit(1);

  if (!marketRow) {
    return null;
  }

  const filter = parsed.filter ?? "all";
  const mappedFilter = filter === "unknown" ? "pending" : filter;
  const searchTerm = (parsed.search ?? "").trim().toLowerCase();
  const limit = parsed.limit ?? 25;
  const page = parsed.page ?? 1;
  const offset = (Math.max(1, page) - 1) * limit;
  const scope = await getAdminUserDataScope();
  const scopeFilterSql =
    scope === "both" ? sql`` : sql`AND a.user_type = ${scope}`;

  const queryResult = await db.execute<{
    payload: {
      stats: RawStatsRow;
      total_filtered: number | string;
      bets: RawEvaluatedBetRow[];
    };
  }>(sql`
    WITH scoped_bets AS (
      SELECT
        b.id,
        b.auth_id,
        a.name AS user_name,
        a.phone AS user_phone,
        b.game_type,
        b.session,
        b.primary_option,
        b.secondary_option,
        b.amount,
        b.potential_payout,
        b.win_status,
        b.win_amount,
        CASE b.win_status
          WHEN 'win' THEN 'win'
          WHEN 'lost' THEN 'lost'
          ELSE 'unknown'
        END AS simulated_status,
        b.bet_date::text AS bet_date,
        b.created_at
      FROM market_bets b
      LEFT JOIN auth a ON a.id = b.auth_id
      WHERE (
        b.result_id = ${resultRow.id}::uuid
        OR (b.market_id = ${resultRow.market_id}::uuid AND b.bet_date = ${resultRow.result_date}::date)
      )
      ${scopeFilterSql}
    ),
    stats AS (
      SELECT
        COUNT(*)::int AS total_bets_count,
        COALESCE(SUM(amount), 0)::bigint AS total_inflow,
        COALESCE(SUM(CASE WHEN win_status = 'win' THEN win_amount ELSE 0 END), 0)::bigint AS total_payout,
        COUNT(*) FILTER (WHERE win_status = 'win')::int AS winning_bets_count,
        COUNT(*) FILTER (WHERE win_status = 'lost')::int AS losing_bets_count,
        COUNT(*) FILTER (WHERE win_status = 'pending')::int AS pending_bets_count,
        COUNT(DISTINCT auth_id)::int AS affected_users_count
      FROM scoped_bets
    ),
    filtered_bets AS (
      SELECT *
      FROM scoped_bets sb
      WHERE (${mappedFilter}::text = 'all' OR sb.win_status::text = ${mappedFilter}::text)
        AND (
          ${searchTerm}::text = ''
          OR lower(sb.primary_option) LIKE '%' || ${searchTerm}::text || '%'
          OR lower(COALESCE(sb.secondary_option, '')) LIKE '%' || ${searchTerm}::text || '%'
          OR lower(COALESCE(sb.user_name, '')) LIKE '%' || ${searchTerm}::text || '%'
          OR lower(COALESCE(sb.user_phone, '')) LIKE '%' || ${searchTerm}::text || '%'
        )
    ),
    filtered_count AS (
      SELECT COUNT(*)::int AS total FROM filtered_bets
    ),
    paged_bets AS (
      SELECT *
      FROM filtered_bets
      ORDER BY
        CASE win_status WHEN 'win' THEN 1 WHEN 'lost' THEN 2 ELSE 3 END,
        created_at DESC
      LIMIT ${limit}::int
      OFFSET ${offset}::int
    )
    SELECT json_build_object(
      'stats', (SELECT row_to_json(stats) FROM stats),
      'total_filtered', (SELECT total FROM filtered_count),
      'bets', COALESCE((SELECT json_agg(row_to_json(pb)) FROM paged_bets pb), '[]'::json)
    ) AS payload
  `);

  const payload = queryResult.rows[0]?.payload;

  return {
    result: mapMarketResultRow(resultRow),
    market: mapMarketRow(marketRow),
    stats: mapStatsRow(payload?.stats),
    totalFiltered: Number(payload?.total_filtered ?? 0),
    bets: (payload?.bets ?? []).map(mapEvaluatedBetRow),
  };
}

function formatWinTransactionNote(params: {
  marketName: string;
  gameType: GameType;
  session: BetSession | null;
  primaryOption: string;
  secondaryOption: string | null;
}): string {
  const gameName = getGameName(params.gameType);
  const sessionPart = params.session
    ? ` (${params.session.toUpperCase()})`
    : "";
  const optionPart = params.secondaryOption
    ? `${params.primaryOption} × ${params.secondaryOption}`
    : params.primaryOption;
  return `Win Payout: ${params.marketName} • ${gameName}${sessionPart} [${optionPart}]`;
}

export async function declareMarketResult(
  caller: AdminActor,
  input: DeclareMarketResultInput,
): Promise<DeclareResultResponse> {
  assertAdmin(caller);
  const parsed = declareMarketResultSchema.parse(input);

  const openPanna = parsed.openPanna.trim();
  if (!isCanonicalPanna(openPanna)) {
    throw Err.validation(`Invalid Open Panna "${openPanna}".`);
  }

  let closePanna: string | null = null;
  if (parsed.declareType === "full") {
    closePanna = parsed.closePanna?.trim() || null;
    if (!closePanna || !isCanonicalPanna(closePanna)) {
      throw Err.validation(
        "Valid canonical 3-digit Close Panna is required for full result.",
      );
    }
  }

  const { openDigit, closeDigit, jodi } = deriveResultDigits(
    openPanna,
    closePanna,
  );
  if (!openDigit) {
    throw Err.validation("Failed to derive Open Digit.");
  }

  try {
    return await withTransaction(async (tx) => {
      const [marketRow] = await tx
        .select()
        .from(marketsTable)
        .where(
          and(
            eq(marketsTable.id, parsed.marketId),
            eq(marketsTable.is_deleted, false),
          ),
        )
        .for("update")
        .limit(1);

      if (!marketRow) {
        throw Err.notFound("Market not found or has been removed.");
      }

      const [existingResult] = await tx
        .select()
        .from(marketResultsTable)
        .where(
          and(
            eq(marketResultsTable.market_id, parsed.marketId),
            eq(marketResultsTable.result_date, parsed.resultDate),
          ),
        )
        .for("update")
        .limit(1);

      if (existingResult?.full_result_at) {
        throw Err.conflict(
          "Full result has already been declared for this market and date.",
        );
      }

      if (existingResult?.half_result_at) {
        if (parsed.declareType === "half") {
          throw Err.conflict(
            "Half result has already been declared. Enter Close Panna to declare Full result.",
          );
        }
        if (existingResult.open_panna !== openPanna) {
          throw Err.validation(
            "Cannot modify Open Panna after Half result has already been declared.",
          );
        }
      }

      const now = new Date();
      let savedResult: MarketResultRow | undefined;

      if (existingResult) {
        const [updated] = await tx
          .update(marketResultsTable)
          .set({
            open_panna: openPanna,
            open_digit: openDigit,
            close_panna: parsed.declareType === "full" ? closePanna : null,
            close_digit: parsed.declareType === "full" ? closeDigit : null,
            jodi: parsed.declareType === "full" ? jodi : null,
            half_result_at: existingResult.half_result_at ?? now,
            full_result_at: parsed.declareType === "full" ? now : null,
          })
          .where(eq(marketResultsTable.id, existingResult.id))
          .returning();
        savedResult = updated;
      } else {
        const [inserted] = await tx
          .insert(marketResultsTable)
          .values({
            market_id: parsed.marketId,
            result_date: parsed.resultDate,
            open_panna: openPanna,
            open_digit: openDigit,
            close_panna: parsed.declareType === "full" ? closePanna : null,
            close_digit: parsed.declareType === "full" ? closeDigit : null,
            jodi: parsed.declareType === "full" ? jodi : null,
            half_result_at: now,
            full_result_at: parsed.declareType === "full" ? now : null,
          })
          .returning();
        savedResult = inserted;
      }

      if (!savedResult) {
        throw Err.internal("Failed to persist market result.");
      }

      interface WonBetSettlement {
        id: string;
        auth_id: string;
        win_amount: number;
        game_type: GameType;
        session: string | null;
        primary_option: string;
        secondary_option: string | null;
      }

      const wonBets: WonBetSettlement[] = [];
      let losingCount = 0;

      const shouldSettleOpen =
        parsed.declareType === "half" || !existingResult?.half_result_at;

      if (shouldSettleOpen) {
        const openWinners = await tx
          .update(marketBetsTable)
          .set({
            win_status: "win",
            win_amount: marketBetsTable.potential_payout,
            result_id: savedResult.id,
          })
          .where(
            and(
              eq(marketBetsTable.market_id, parsed.marketId),
              eq(marketBetsTable.bet_date, parsed.resultDate),
              eq(marketBetsTable.win_status, "pending"),
              eq(marketBetsTable.session, "open"),
              sql`${marketBetsTable.game_type} <> 'half_sangam'`,
              or(
                and(
                  eq(marketBetsTable.game_type, "single_ank"),
                  eq(marketBetsTable.primary_option, openDigit),
                ),
                and(
                  inArray(marketBetsTable.game_type, [
                    "single_panna",
                    "double_panna",
                    "triple_panna",
                  ]),
                  eq(marketBetsTable.primary_option, openPanna),
                ),
              ),
            ),
          )
          .returning({
            id: marketBetsTable.id,
            auth_id: marketBetsTable.auth_id,
            win_amount: marketBetsTable.win_amount,
            game_type: marketBetsTable.game_type,
            session: marketBetsTable.session,
            primary_option: marketBetsTable.primary_option,
            secondary_option: marketBetsTable.secondary_option,
          });

        for (const row of openWinners) {
          wonBets.push({
            ...row,
            win_amount: Number(row.win_amount),
          });
        }

        const openLosers = await tx
          .update(marketBetsTable)
          .set({
            win_status: "lost",
            win_amount: 0,
            result_id: savedResult.id,
          })
          .where(
            and(
              eq(marketBetsTable.market_id, parsed.marketId),
              eq(marketBetsTable.bet_date, parsed.resultDate),
              eq(marketBetsTable.win_status, "pending"),
              eq(marketBetsTable.session, "open"),
              sql`${marketBetsTable.game_type} <> 'half_sangam'`,
            ),
          )
          .returning({ id: marketBetsTable.id });

        losingCount += openLosers.length;
      }

      if (parsed.declareType === "full" && closePanna && closeDigit && jodi) {
        const closeAndFullWinners = await tx
          .update(marketBetsTable)
          .set({
            win_status: "win",
            win_amount: marketBetsTable.potential_payout,
            result_id: savedResult.id,
          })
          .where(
            and(
              eq(marketBetsTable.market_id, parsed.marketId),
              eq(marketBetsTable.bet_date, parsed.resultDate),
              eq(marketBetsTable.win_status, "pending"),
              or(
                and(
                  eq(marketBetsTable.session, "close"),
                  eq(marketBetsTable.game_type, "single_ank"),
                  eq(marketBetsTable.primary_option, closeDigit),
                ),
                and(
                  eq(marketBetsTable.session, "close"),
                  inArray(marketBetsTable.game_type, [
                    "single_panna",
                    "double_panna",
                    "triple_panna",
                  ]),
                  eq(marketBetsTable.primary_option, closePanna),
                ),
                and(
                  eq(marketBetsTable.session, "close"),
                  eq(marketBetsTable.game_type, "half_sangam"),
                  eq(marketBetsTable.primary_option, closeDigit),
                  eq(marketBetsTable.secondary_option, openPanna),
                ),
                and(
                  eq(marketBetsTable.session, "open"),
                  eq(marketBetsTable.game_type, "half_sangam"),
                  eq(marketBetsTable.primary_option, openDigit),
                  eq(marketBetsTable.secondary_option, closePanna),
                ),
                and(
                  eq(marketBetsTable.game_type, "jodi"),
                  eq(marketBetsTable.primary_option, jodi),
                ),
                and(
                  eq(marketBetsTable.game_type, "full_sangam"),
                  eq(marketBetsTable.primary_option, openPanna),
                  eq(marketBetsTable.secondary_option, closePanna),
                ),
              ),
            ),
          )
          .returning({
            id: marketBetsTable.id,
            auth_id: marketBetsTable.auth_id,
            win_amount: marketBetsTable.win_amount,
            game_type: marketBetsTable.game_type,
            session: marketBetsTable.session,
            primary_option: marketBetsTable.primary_option,
            secondary_option: marketBetsTable.secondary_option,
          });

        for (const row of closeAndFullWinners) {
          wonBets.push({
            ...row,
            win_amount: Number(row.win_amount),
          });
        }

        const remainingLosers = await tx
          .update(marketBetsTable)
          .set({
            win_status: "lost",
            win_amount: 0,
            result_id: savedResult.id,
          })
          .where(
            and(
              eq(marketBetsTable.market_id, parsed.marketId),
              eq(marketBetsTable.bet_date, parsed.resultDate),
              eq(marketBetsTable.win_status, "pending"),
            ),
          )
          .returning({ id: marketBetsTable.id });

        losingCount += remainingLosers.length;
      }

      let totalPayout = 0;
      let creditedUsersCount = 0;

      if (wonBets.length > 0) {
        const wonBetIds = wonBets.map((b) => b.id);
        const existingTxRows = await tx
          .select({ refId: transactionsTable.ref_id })
          .from(transactionsTable)
          .where(
            and(
              eq(transactionsTable.kind, "bet_win"),
              inArray(transactionsTable.ref_id, wonBetIds),
            ),
          );

        const alreadyCreditedSet = new Set(
          existingTxRows.map((r) => r.refId).filter(Boolean),
        );

        const uncreditedWins = wonBets.filter(
          (b) => !alreadyCreditedSet.has(b.id) && b.win_amount > 0,
        );

        if (uncreditedWins.length > 0) {
          const userTotals = new Map<string, number>();
          for (const win of uncreditedWins) {
            userTotals.set(
              win.auth_id,
              (userTotals.get(win.auth_id) ?? 0) + win.win_amount,
            );
            totalPayout += win.win_amount;
          }

          const sortedAuthIds = [...userTotals.keys()].sort();
          creditedUsersCount = sortedAuthIds.length;

          await tx
            .insert(walletTable)
            .values(
              sortedAuthIds.map((authId) => ({
                auth_id: authId,
                status: "active" as const,
                balance: 0,
              })),
            )
            .onConflictDoNothing({ target: walletTable.auth_id });

          await tx
            .select({ id: walletTable.id })
            .from(walletTable)
            .where(inArray(walletTable.auth_id, sortedAuthIds))
            .orderBy(walletTable.auth_id)
            .for("update");

          for (const authId of sortedAuthIds) {
            const creditAmount = userTotals.get(authId) ?? 0;
            if (creditAmount <= 0) continue;
            await tx
              .update(walletTable)
              .set({
                balance: sql`${walletTable.balance} + ${creditAmount}`,
              })
              .where(eq(walletTable.auth_id, authId));
          }

          await tx.insert(transactionsTable).values(
            uncreditedWins.map((win) => ({
              auth_id: win.auth_id,
              amount: win.win_amount,
              kind: "bet_win" as const,
              status: "success" as const,
              ref_id: win.id,
              is_automatic: true,
              note: formatWinTransactionNote({
                marketName: marketRow.name,
                gameType: win.game_type,
                session: (win.session as BetSession | null) ?? null,
                primaryOption: win.primary_option,
                secondaryOption: win.secondary_option,
              }),
              system_note: `Result settlement (${parsed.declareType}) for ${parsed.resultDate}`,
            })),
          );
        }
      }

      return {
        result: mapMarketResultRow(savedResult),
        winningBetsCount: wonBets.length,
        losingBetsCount: losingCount,
        totalPayout,
        creditedUsersCount,
      };
    });
  } catch (err) {
    rethrowMappedDbError(err);
  }
}

export async function deleteMarketResult(
  caller: AdminActor,
  resultId: string,
): Promise<DeleteResultResponse> {
  assertAdmin(caller);
  const parsed = deleteMarketResultSchema.parse({ resultId });

  try {
    return await withTransaction(async (tx) => {
      const [existingResult] = await tx
        .select()
        .from(marketResultsTable)
        .where(eq(marketResultsTable.id, parsed.resultId))
        .for("update")
        .limit(1);

      if (!existingResult) {
        throw Err.notFound("Market result not found.");
      }

      const affectedBets = await tx
        .select({ id: marketBetsTable.id })
        .from(marketBetsTable)
        .where(
          or(
            eq(marketBetsTable.result_id, existingResult.id),
            and(
              eq(marketBetsTable.market_id, existingResult.market_id),
              eq(marketBetsTable.bet_date, existingResult.result_date),
            ),
          ),
        )
        .for("update");

      const affectedBetIds = affectedBets.map((b) => b.id);
      let revertedTransactionsCount = 0;
      let deductedUsersCount = 0;

      if (affectedBetIds.length > 0) {
        const deletedTx = await tx
          .delete(transactionsTable)
          .where(
            and(
              eq(transactionsTable.kind, "bet_win"),
              inArray(transactionsTable.ref_id, affectedBetIds),
            ),
          )
          .returning({
            id: transactionsTable.id,
            auth_id: transactionsTable.auth_id,
            amount: transactionsTable.amount,
          });

        revertedTransactionsCount = deletedTx.length;

        if (deletedTx.length > 0) {
          const userDeductions = new Map<string, number>();
          for (const tRow of deletedTx) {
            userDeductions.set(
              tRow.auth_id,
              (userDeductions.get(tRow.auth_id) ?? 0) + Number(tRow.amount),
            );
          }

          const sortedAuthIds = [...userDeductions.keys()].sort();
          deductedUsersCount = sortedAuthIds.length;

          await tx
            .select({ id: walletTable.id })
            .from(walletTable)
            .where(inArray(walletTable.auth_id, sortedAuthIds))
            .orderBy(walletTable.auth_id)
            .for("update");

          for (const authId of sortedAuthIds) {
            const deductAmount = userDeductions.get(authId) ?? 0;
            if (deductAmount <= 0) continue;
            await tx
              .update(walletTable)
              .set({
                balance: sql`GREATEST(0, ${walletTable.balance} - ${deductAmount})`,
              })
              .where(eq(walletTable.auth_id, authId));
          }
        }

        await tx
          .update(marketBetsTable)
          .set({
            win_status: "pending",
            win_amount: 0,
            result_id: null,
          })
          .where(inArray(marketBetsTable.id, affectedBetIds));
      }

      await tx
        .delete(marketResultsTable)
        .where(eq(marketResultsTable.id, existingResult.id));

      return {
        deletedResultId: existingResult.id,
        revertedBetsCount: affectedBetIds.length,
        revertedTransactionsCount,
        deductedUsersCount,
      };
    });
  } catch (err) {
    rethrowMappedDbError(err);
  }
}
