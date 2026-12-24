import "server-only";
import {
  and,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  lte,
  notInArray,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import type { AdminActor } from "@repo/auth/types";
import { calculateWalletBalance } from "@repo/auth/lib/wallet";
import { Err } from "@repo/core/errors";
import { logger } from "@repo/core/logger";
import type { BonusKind } from "@repo/database/enums/bonus_kind";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import { walletTable } from "@repo/database/schema/auth/wallet/wallet.table";
import {
  bonusClaimsTable,
  type BonusClaimRow,
} from "@repo/database/schema/bonuses/bonus_claims/bonus_claims.table";
import {
  bonusesTable,
  type BonusRow,
} from "@repo/database/schema/bonuses/bonuses/bonuses.table";
import { marketBetsTable } from "@repo/database/schema/markets/market_bets/market_bets.table";
import { marketsTable } from "@repo/database/schema/markets/markets/markets.table";
import { referralsTable } from "@repo/database/schema/referrals/referrals/referrals.table";
import { transactionsTable } from "@repo/database/schema/transactions/transactions/transactions.table";
import {
  buildAdminUserScopeCondition,
  db,
  getAdminUserDataScope,
  mapDbError,
  withTransaction,
  type DbTransaction,
} from "@repo/database/server";
import {
  adminBonusStatsSchema,
  bonusIdSchema,
  createBonusSchema,
  listBonusClaimsSchema,
  toggleBonusActiveSchema,
  toggleBonusFeaturedSchema,
  updateBonusSchema,
  type AdminBonusStatsInput,
  type CreateBonusInput,
  type ListBonusClaimsInput,
  type ToggleBonusActiveInput,
  type ToggleBonusFeaturedInput,
  type UpdateBonusInput,
} from "../schemas";
import type {
  AdminBonusStats,
  BonusClaimItem,
  BonusItem,
  TopBonusStatItem,
} from "../types";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

function parseValidBoundary(
  value: string | null | undefined,
  boundary: "start" | "end",
): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const suffix =
      boundary === "start" ? "T00:00:00.000+05:30" : "T23:59:59.999+05:30";
    return new Date(`${trimmed}${suffix}`);
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function mapBonusRow(row: BonusRow, marketName: string | null): BonusItem {
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    about: row.about,
    validFrom: row.valid_from.toISOString(),
    validTill: row.valid_till ? row.valid_till.toISOString() : null,
    isActive: row.is_active,
    isFeatured: row.is_featured,
    isDeleted: row.is_deleted,
    bonusAmountRupees: Number(row.bonus_amount),
    minTriggerAmountRupees: Number(row.min_trigger_amount),
    showAt: Array.isArray(row.show_at) ? row.show_at : [],
    claimLimit: row.claim_limit,
    marketId: row.market_id,
    marketName,
    metadata: row.metadata ?? {},
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function activeWindowConditions(now: Date): SQL[] {
  return [
    eq(bonusesTable.is_active, true),
    eq(bonusesTable.is_deleted, false),
    lte(bonusesTable.valid_from, now),
    or(isNull(bonusesTable.valid_till), gte(bonusesTable.valid_till, now))!,
  ];
}

export async function listBonusesForAdmin(
  caller: AdminActor,
): Promise<BonusItem[]> {
  assertAdmin(caller);

  const rows = await db
    .select({
      bonus: bonusesTable,
      marketName: marketsTable.name,
    })
    .from(bonusesTable)
    .leftJoin(marketsTable, eq(bonusesTable.market_id, marketsTable.id))
    .where(eq(bonusesTable.is_deleted, false))
    .orderBy(desc(bonusesTable.created_at));

  return rows.map((r) => mapBonusRow(r.bonus, r.marketName ?? null));
}

export async function listActiveBonusesForUsers(): Promise<BonusItem[]> {
  const now = new Date();
  const rows = await db
    .select({
      bonus: bonusesTable,
      marketName: marketsTable.name,
    })
    .from(bonusesTable)
    .leftJoin(marketsTable, eq(bonusesTable.market_id, marketsTable.id))
    .where(and(...activeWindowConditions(now)))
    .orderBy(
      desc(bonusesTable.is_featured),
      desc(bonusesTable.bonus_amount),
      desc(bonusesTable.created_at),
    );

  return rows.map((r) => mapBonusRow(r.bonus, r.marketName ?? null));
}

export async function getBonusByIdForAdmin(
  caller: AdminActor,
  bonusId: string,
): Promise<BonusItem | null> {
  assertAdmin(caller);
  const parsed = bonusIdSchema.parse({ id: bonusId });

  const [row] = await db
    .select({
      bonus: bonusesTable,
      marketName: marketsTable.name,
    })
    .from(bonusesTable)
    .leftJoin(marketsTable, eq(bonusesTable.market_id, marketsTable.id))
    .where(
      and(eq(bonusesTable.id, parsed.id), eq(bonusesTable.is_deleted, false)),
    )
    .limit(1);

  if (!row) return null;
  return mapBonusRow(row.bonus, row.marketName ?? null);
}

export async function listBonusClaimsForAdmin(
  caller: AdminActor,
  input: ListBonusClaimsInput = { limit: 100 },
): Promise<BonusClaimItem[]> {
  assertAdmin(caller);
  const parsed = listBonusClaimsSchema.parse(input);

  const conditions: SQL[] = [];
  if (parsed.bonusId) {
    conditions.push(eq(bonusClaimsTable.bonus_id, parsed.bonusId));
  }
  const scope = await getAdminUserDataScope();
  const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
  if (scopeCond) {
    conditions.push(scopeCond);
  }

  const rows = await db
    .select({
      claim: bonusClaimsTable,
      bonusKind: bonusesTable.kind,
      bonusName: bonusesTable.name,
      userName: authTable.name,
      userPhone: authTable.phone,
    })
    .from(bonusClaimsTable)
    .leftJoin(bonusesTable, eq(bonusClaimsTable.bonus_id, bonusesTable.id))
    .leftJoin(authTable, eq(bonusClaimsTable.auth_id, authTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(bonusClaimsTable.created_at))
    .limit(parsed.limit);

  return rows.map((r) => ({
    id: r.claim.id,
    bonusId: r.claim.bonus_id,
    bonusKind: r.bonusKind ?? "welcome",
    bonusName: r.bonusName ?? "Bonus Campaign",
    authId: r.claim.auth_id,
    userName: r.userName ?? "Player",
    userPhone: r.userPhone ?? "",
    transactionId: r.claim.transaction_id,
    amountRupees: Number(r.claim.amount),
    refId: r.claim.ref_id,
    metadata: r.claim.metadata ?? {},
    createdAt: r.claim.created_at.toISOString(),
  }));
}

export async function createBonusByAdmin(
  caller: AdminActor,
  input: CreateBonusInput,
): Promise<BonusItem> {
  assertAdmin(caller);
  const parsed = createBonusSchema.parse(input);

  const validFromDate =
    parseValidBoundary(parsed.validFrom, "start") ?? new Date();
  const validTillDate = parseValidBoundary(parsed.validTill, "end");

  if (validTillDate && validTillDate < validFromDate) {
    throw Err.validation("Valid till date must be after valid from date");
  }

  const normalizedShowAt = Array.from(
    new Set(
      parsed.showAt.map((r) => {
        const trimmed = r.trim();
        return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
      }),
    ),
  );

  try {
    const [inserted] = await db
      .insert(bonusesTable)
      .values({
        kind: parsed.kind,
        name: parsed.name,
        about: parsed.about,
        valid_from: validFromDate,
        valid_till: validTillDate,
        is_active: parsed.isActive,
        is_featured: parsed.isFeatured,
        bonus_amount: parsed.bonusAmountRupees,
        min_trigger_amount: parsed.minTriggerAmountRupees,
        show_at: normalizedShowAt,
        claim_limit: parsed.claimLimit ?? null,
        market_id: parsed.marketId ?? null,
        metadata: parsed.metadata ?? {},
      })
      .returning();

    if (!inserted) {
      throw Err.internal("Failed to create bonus campaign");
    }

    const enriched = await getBonusByIdForAdmin(caller, inserted.id);
    if (!enriched) throw Err.notFound("Bonus campaign not found");
    return enriched;
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function updateBonusByAdmin(
  caller: AdminActor,
  input: UpdateBonusInput,
): Promise<BonusItem> {
  assertAdmin(caller);
  const parsed = updateBonusSchema.parse(input);

  const patch: Partial<typeof bonusesTable.$inferInsert> = {};
  if (parsed.kind !== undefined) patch.kind = parsed.kind;
  if (parsed.name !== undefined) patch.name = parsed.name;
  if (parsed.about !== undefined) patch.about = parsed.about;
  if (parsed.isActive !== undefined) patch.is_active = parsed.isActive;
  if (parsed.isFeatured !== undefined) patch.is_featured = parsed.isFeatured;
  if (parsed.bonusAmountRupees !== undefined) {
    patch.bonus_amount = parsed.bonusAmountRupees;
  }
  if (parsed.minTriggerAmountRupees !== undefined) {
    patch.min_trigger_amount = parsed.minTriggerAmountRupees;
  }
  if (parsed.showAt !== undefined) {
    patch.show_at = Array.from(
      new Set(
        parsed.showAt.map((r) => {
          const trimmed = r.trim();
          return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
        }),
      ),
    );
  }
  if (parsed.claimLimit !== undefined) patch.claim_limit = parsed.claimLimit;
  if (parsed.marketId !== undefined) patch.market_id = parsed.marketId;
  if (parsed.metadata !== undefined) patch.metadata = parsed.metadata;
  if (parsed.validFrom !== undefined) {
    patch.valid_from =
      parseValidBoundary(parsed.validFrom, "start") ?? new Date();
  }
  if (parsed.validTill !== undefined) {
    patch.valid_till = parseValidBoundary(parsed.validTill, "end");
  }

  try {
    const [updated] = await db
      .update(bonusesTable)
      .set(patch)
      .where(
        and(eq(bonusesTable.id, parsed.id), eq(bonusesTable.is_deleted, false)),
      )
      .returning({ id: bonusesTable.id });

    if (!updated) {
      throw Err.notFound("Bonus campaign not found");
    }

    const enriched = await getBonusByIdForAdmin(caller, updated.id);
    if (!enriched) throw Err.notFound("Bonus campaign not found");
    return enriched;
  } catch (err) {
    throw mapDbError(err);
  }
}

export async function toggleBonusActiveByAdmin(
  caller: AdminActor,
  input: ToggleBonusActiveInput,
): Promise<BonusItem> {
  assertAdmin(caller);
  const parsed = toggleBonusActiveSchema.parse(input);
  return updateBonusByAdmin(caller, {
    id: parsed.id,
    isActive: parsed.isActive,
  });
}

export async function toggleBonusFeaturedByAdmin(
  caller: AdminActor,
  input: ToggleBonusFeaturedInput,
): Promise<BonusItem> {
  assertAdmin(caller);
  const parsed = toggleBonusFeaturedSchema.parse(input);
  return updateBonusByAdmin(caller, {
    id: parsed.id,
    isFeatured: parsed.isFeatured,
  });
}

export async function deleteBonusByAdmin(
  caller: AdminActor,
  id: string,
): Promise<{ id: string }> {
  assertAdmin(caller);
  const parsed = bonusIdSchema.parse({ id });

  const [deleted] = await db
    .update(bonusesTable)
    .set({
      is_deleted: true,
      is_active: false,
    })
    .where(
      and(eq(bonusesTable.id, parsed.id), eq(bonusesTable.is_deleted, false)),
    )
    .returning({ id: bonusesTable.id });

  if (!deleted) {
    throw Err.notFound("Bonus campaign not found");
  }

  return deleted;
}

export async function getAdminBonusStats(
  caller: AdminActor,
  input: AdminBonusStatsInput = {},
): Promise<AdminBonusStats> {
  assertAdmin(caller);
  const parsed = adminBonusStatsSchema.parse(input);

  const fromDate = parseValidBoundary(parsed.dateFrom, "start");
  const toDate = parseValidBoundary(parsed.dateTo, "end");

  const scope = await getAdminUserDataScope();
  const claimConditions: SQL[] = [];
  if (fromDate)
    claimConditions.push(gte(bonusClaimsTable.created_at, fromDate));
  if (toDate) claimConditions.push(lte(bonusClaimsTable.created_at, toDate));
  const scopeCond = buildAdminUserScopeCondition(authTable.user_type, scope);
  if (scopeCond) {
    claimConditions.push(scopeCond);
  }
  const claimWhere =
    claimConditions.length > 0 ? and(...claimConditions) : undefined;

  const [campaignRows, claimsSummaryRows, topRows] = await Promise.all([
    db
      .select({
        totalActive: sql<number>`COALESCE(COUNT(*) FILTER (WHERE ${bonusesTable.is_active} = true), 0)`,
        totalInactive: sql<number>`COALESCE(COUNT(*) FILTER (WHERE ${bonusesTable.is_active} = false), 0)`,
        maxBonusRupees: sql<number>`COALESCE(MAX(${bonusesTable.bonus_amount}), 0)`,
      })
      .from(bonusesTable)
      .where(eq(bonusesTable.is_deleted, false)),
    db
      .select({
        totalClaimedRupees: sql<number>`COALESCE(SUM(${bonusClaimsTable.amount}), 0)`,
        totalClaimsCount: count(),
      })
      .from(bonusClaimsTable)
      .leftJoin(authTable, eq(bonusClaimsTable.auth_id, authTable.id))
      .where(claimWhere),
    db
      .select({
        id: bonusesTable.id,
        name: bonusesTable.name,
        kind: bonusesTable.kind,
        isActive: bonusesTable.is_active,
        bonusAmountRupees: bonusesTable.bonus_amount,
        totalDistributedRupees: sql<number>`COALESCE(SUM(${bonusClaimsTable.amount}), 0)`,
        claimsCount: count(bonusClaimsTable.id),
        distinctUsersCount: sql<number>`COUNT(DISTINCT ${bonusClaimsTable.auth_id})`,
      })
      .from(bonusesTable)
      .innerJoin(
        bonusClaimsTable,
        eq(bonusClaimsTable.bonus_id, bonusesTable.id),
      )
      .leftJoin(authTable, eq(bonusClaimsTable.auth_id, authTable.id))
      .where(
        claimWhere
          ? and(eq(bonusesTable.is_deleted, false), claimWhere)
          : eq(bonusesTable.is_deleted, false),
      )
      .groupBy(bonusesTable.id)
      .orderBy(desc(sql`COALESCE(SUM(${bonusClaimsTable.amount}), 0)`))
      .limit(10),
  ]);

  const camp = campaignRows[0];
  const claims = claimsSummaryRows[0];

  const topBonuses: TopBonusStatItem[] = topRows.map((row) => ({
    id: row.id,
    name: row.name,
    kind: row.kind,
    isActive: row.isActive,
    bonusAmountRupees: Number(row.bonusAmountRupees),
    totalDistributedRupees: Number(row.totalDistributedRupees),
    claimsCount: Number(row.claimsCount),
    distinctUsersCount: Number(row.distinctUsersCount),
  }));

  return {
    totalActive: Number(camp?.totalActive ?? 0),
    totalInactive: Number(camp?.totalInactive ?? 0),
    maxBonusRupees: Number(camp?.maxBonusRupees ?? 0),
    totalClaimedRupees: Number(claims?.totalClaimedRupees ?? 0),
    totalClaimsCount: Number(claims?.totalClaimsCount ?? 0),
    topBonuses,
  };
}

// =============================================================================
// Server-Side Bonus Fulfillment Engine (replaces PostgreSQL triggers)
// =============================================================================

export interface ClaimBonusParams {
  bonusId: string;
  authId: string;
  refId?: string;
  note?: string;
  systemNote?: string;
  metadata?: Record<string, unknown>;
}

export interface ClaimBonusResult {
  claimed: boolean;
  amount: number;
  newBalance: number | null;
  claim?: BonusClaimRow;
}

/**
 * Atomically evaluates eligibility (valid date window, claim limit, idempotent refId),
 * logs `bonus_claims` + `transactions` (`kind = 'bonus'`, `status = 'success'`),
 * and reads the trigger-updated wallet balance inside the caller's transaction.
 */
export async function claimBonusRewardInTx(
  tx: DbTransaction,
  params: ClaimBonusParams,
): Promise<ClaimBonusResult> {
  const now = new Date();
  const [bonus] = await tx
    .select()
    .from(bonusesTable)
    .where(
      and(eq(bonusesTable.id, params.bonusId), ...activeWindowConditions(now)),
    )
    .limit(1);

  if (!bonus || Number(bonus.bonus_amount) <= 0) {
    return { claimed: false, amount: 0, newBalance: null };
  }

  const bonusAmount = Number(bonus.bonus_amount);

  const [userRow] = await tx
    .select({ id: authTable.id, isActive: authTable.is_active })
    .from(authTable)
    .where(eq(authTable.id, params.authId))
    .limit(1);

  if (!userRow || !userRow.isActive) {
    return { claimed: false, amount: 0, newBalance: null };
  }

  await tx
    .insert(walletTable)
    .values({
      auth_id: params.authId,
      status: "active",
    })
    .onConflictDoNothing({ target: walletTable.auth_id });

  const [wallet] = await tx
    .select({
      id: walletTable.id,
      status: walletTable.status,
    })
    .from(walletTable)
    .where(eq(walletTable.auth_id, params.authId))
    .for("update")
    .limit(1);

  if (!wallet || wallet.status !== "active") {
    return { claimed: false, amount: 0, newBalance: null };
  }

  if (bonus.claim_limit !== null) {
    const [claimCountRow] = await tx
      .select({ cnt: count() })
      .from(bonusClaimsTable)
      .where(
        and(
          eq(bonusClaimsTable.bonus_id, bonus.id),
          eq(bonusClaimsTable.auth_id, params.authId),
        ),
      );

    if (Number(claimCountRow?.cnt ?? 0) >= bonus.claim_limit) {
      return { claimed: false, amount: 0, newBalance: null };
    }
  }

  const cleanRefId = (params.refId ?? "").trim();
  if (cleanRefId) {
    const [dup] = await tx
      .select({ id: bonusClaimsTable.id })
      .from(bonusClaimsTable)
      .where(
        and(
          eq(bonusClaimsTable.bonus_id, bonus.id),
          eq(bonusClaimsTable.auth_id, params.authId),
          eq(bonusClaimsTable.ref_id, cleanRefId),
        ),
      )
      .limit(1);

    if (dup) {
      return { claimed: false, amount: 0, newBalance: null };
    }
  }

  const [insertedClaim] = await tx
    .insert(bonusClaimsTable)
    .values({
      bonus_id: bonus.id,
      auth_id: params.authId,
      amount: bonusAmount,
      ref_id: cleanRefId,
      metadata: params.metadata ?? {},
    })
    .returning();

  if (!insertedClaim) {
    return { claimed: false, amount: 0, newBalance: null };
  }

  const [bonusTx] = await tx
    .insert(transactionsTable)
    .values({
      auth_id: params.authId,
      amount: bonusAmount,
      kind: "bonus",
      status: "success",
      note: params.note?.trim() || `${bonus.name} Bonus`,
      system_note:
        params.systemNote?.trim() ||
        `Bonus awarded: ${bonus.name} (${bonus.kind})`,
      ref_id: insertedClaim.id,
      is_automatic: true,
    })
    .returning({ id: transactionsTable.id });

  if (bonusTx) {
    await tx
      .update(bonusClaimsTable)
      .set({ transaction_id: bonusTx.id })
      .where(eq(bonusClaimsTable.id, insertedClaim.id));
  }

  const [updatedWallet] = await tx
    .select({
      deposit: walletTable.deposit,
      withdrawal: walletTable.withdrawal,
      bet: walletTable.bet,
      bet_win: walletTable.bet_win,
      bet_refund: walletTable.bet_refund,
      settlement_add: walletTable.settlement_add,
      settlement_subtract: walletTable.settlement_subtract,
      bonus: walletTable.bonus,
      locked_balance: walletTable.locked_balance,
    })
    .from(walletTable)
    .where(eq(walletTable.id, wallet.id))
    .limit(1);

  return {
    claimed: true,
    amount: bonusAmount,
    newBalance: updatedWallet ? calculateWalletBalance(updatedWallet) : null,
    claim: insertedClaim,
  };
}

/**
 * Awards all currently active `welcome` bonuses once for a newly verified user.
 */
export async function processWelcomeBonuses(
  authId: string,
): Promise<{ totalCredited: number; newBalance: number | null }> {
  return withTransaction(async (tx) => {
    const now = new Date();
    const welcomeBonuses = await tx
      .select()
      .from(bonusesTable)
      .where(
        and(eq(bonusesTable.kind, "welcome"), ...activeWindowConditions(now)),
      );

    let totalCredited = 0;
    let latestBalance: number | null = null;

    for (const bonus of welcomeBonuses) {
      const res = await claimBonusRewardInTx(tx, {
        bonusId: bonus.id,
        authId,
        refId: `welcome:${authId}`,
        note: `Welcome Bonus: ${bonus.name}`,
        metadata: { registered_at: now.toISOString() },
      });
      if (res.claimed) {
        totalCredited += res.amount;
        if (res.newBalance !== null) latestBalance = res.newBalance;
      }
    }

    return { totalCredited, newBalance: latestBalance };
  });
}

export interface BetSlipBonusItem {
  id: string;
  amount: number;
}

/**
 * Server-side fulfillment when a user places bets inside `placeMarketBets`:
 * 1. Promotes pending `registered` referrals to `active`.
 * 2. Evaluates `first_bet` (global or market-specific) and `min_bet_amount` bonuses.
 */
export async function processBetBonusesInTx(
  tx: DbTransaction,
  params: {
    authId: string;
    marketId: string;
    insertedBets: BetSlipBonusItem[];
  },
): Promise<{ totalBonusCredited: number; newBalance: number | null }> {
  if (params.insertedBets.length === 0) {
    return { totalBonusCredited: 0, newBalance: null };
  }

  // Activate 'registered' -> 'active' referral upon first bet activity
  await tx
    .update(referralsTable)
    .set({
      status: "active",
      updated_at: new Date(),
    })
    .where(
      and(
        eq(referralsTable.referred_auth_id, params.authId),
        eq(referralsTable.status, "registered"),
      ),
    );

  const now = new Date();
  const betBonuses = await tx
    .select()
    .from(bonusesTable)
    .where(
      and(
        inArray(bonusesTable.kind, ["first_bet", "min_bet_amount"]),
        or(
          isNull(bonusesTable.market_id),
          eq(bonusesTable.market_id, params.marketId),
        ),
        ...activeWindowConditions(now),
      ),
    );

  if (betBonuses.length === 0) {
    return { totalBonusCredited: 0, newBalance: null };
  }

  const insertedBetIds = params.insertedBets.map((b) => b.id);
  const firstBetId = insertedBetIds[0]!;

  const firstBetCampaigns = betBonuses.filter((b) => b.kind === "first_bet");
  const minBetCampaigns = betBonuses.filter((b) => b.kind === "min_bet_amount");

  let priorGlobalBetCount: number | null = null;
  let priorMarketBetCount: number | null = null;
  let totalBonusCredited = 0;
  let latestBalance: number | null = null;

  for (const bonus of firstBetCampaigns) {
    if (!bonus.market_id) {
      if (priorGlobalBetCount === null) {
        const [cntRow] = await tx
          .select({ cnt: count() })
          .from(marketBetsTable)
          .where(
            and(
              eq(marketBetsTable.auth_id, params.authId),
              notInArray(marketBetsTable.id, insertedBetIds),
            ),
          );
        priorGlobalBetCount = Number(cntRow?.cnt ?? 0);
      }

      if (priorGlobalBetCount === 0) {
        const res = await claimBonusRewardInTx(tx, {
          bonusId: bonus.id,
          authId: params.authId,
          refId: firstBetId,
          note: `First Bet Bonus: ${bonus.name}`,
          metadata: {
            bet_id: firstBetId,
            market_id: params.marketId,
          },
        });
        if (res.claimed) {
          totalBonusCredited += res.amount;
          if (res.newBalance !== null) latestBalance = res.newBalance;
        }
      }
    } else if (bonus.market_id === params.marketId) {
      if (priorMarketBetCount === null) {
        const [cntRow] = await tx
          .select({ cnt: count() })
          .from(marketBetsTable)
          .where(
            and(
              eq(marketBetsTable.auth_id, params.authId),
              eq(marketBetsTable.market_id, params.marketId),
              notInArray(marketBetsTable.id, insertedBetIds),
            ),
          );
        priorMarketBetCount = Number(cntRow?.cnt ?? 0);
      }

      if (priorMarketBetCount === 0) {
        const res = await claimBonusRewardInTx(tx, {
          bonusId: bonus.id,
          authId: params.authId,
          refId: firstBetId,
          note: `First Bet Bonus: ${bonus.name}`,
          metadata: {
            bet_id: firstBetId,
            market_id: params.marketId,
          },
        });
        if (res.claimed) {
          totalBonusCredited += res.amount;
          if (res.newBalance !== null) latestBalance = res.newBalance;
        }
      }
    }
  }

  for (const bonus of minBetCampaigns) {
    const threshold = Number(bonus.min_trigger_amount);
    for (const bet of params.insertedBets) {
      if (Number(bet.amount) < threshold) continue;
      const res = await claimBonusRewardInTx(tx, {
        bonusId: bonus.id,
        authId: params.authId,
        refId: bet.id,
        note: `Minimum Bet Bonus: ${bonus.name}`,
        metadata: {
          bet_id: bet.id,
          amount: bet.amount,
          min_threshold: threshold,
          market_id: params.marketId,
        },
      });
      if (res.claimed) {
        totalBonusCredited += res.amount;
        if (res.newBalance !== null) latestBalance = res.newBalance;
      }
    }
  }

  return { totalBonusCredited, newBalance: latestBalance };
}

/**
 * Server-side fulfillment when a deposit transitions to `status = 'success'`:
 * 1. Awards `first_deposit` bonuses if this is the user's first successful deposit.
 * 2. Awards `min_deposit_amount` bonuses if deposit amount meets threshold.
 * 3. Promotes referral from `registered`/`active` -> `success` and awards `referral`
 *    (to referrer) & `referred` (to friend) bonuses.
 */
export async function processDepositApprovalBonusesInTx(
  tx: DbTransaction,
  params: {
    authId: string;
    depositTransactionId: string;
    depositAmount: number;
  },
): Promise<{ totalBonusCredited: number }> {
  const now = new Date();
  let totalBonusCredited = 0;

  try {
    const [depositCountRow] = await tx
      .select({ cnt: count() })
      .from(transactionsTable)
      .where(
        and(
          eq(transactionsTable.auth_id, params.authId),
          eq(transactionsTable.kind, "deposit"),
          eq(transactionsTable.status, "success"),
        ),
      );

    const depositCount = Number(depositCountRow?.cnt ?? 0);

    const depositKinds: BonusKind[] =
      depositCount === 1
        ? ["first_deposit", "min_deposit_amount"]
        : ["min_deposit_amount"];

    const depositBonuses = await tx
      .select()
      .from(bonusesTable)
      .where(
        and(
          inArray(bonusesTable.kind, depositKinds),
          ...activeWindowConditions(now),
        ),
      );

    for (const bonus of depositBonuses) {
      if (bonus.kind === "first_deposit") {
        const res = await claimBonusRewardInTx(tx, {
          bonusId: bonus.id,
          authId: params.authId,
          refId: params.depositTransactionId,
          note: `First Deposit Bonus: ${bonus.name}`,
          metadata: {
            deposit_transaction_id: params.depositTransactionId,
            amount: params.depositAmount,
          },
        });
        if (res.claimed) totalBonusCredited += res.amount;
      } else if (
        bonus.kind === "min_deposit_amount" &&
        params.depositAmount >= Number(bonus.min_trigger_amount)
      ) {
        const res = await claimBonusRewardInTx(tx, {
          bonusId: bonus.id,
          authId: params.authId,
          refId: params.depositTransactionId,
          note: `Minimum Deposit Bonus: ${bonus.name}`,
          metadata: {
            deposit_transaction_id: params.depositTransactionId,
            amount: params.depositAmount,
            min_threshold: Number(bonus.min_trigger_amount),
          },
        });
        if (res.claimed) totalBonusCredited += res.amount;
      }
    }

    // Check referral completion & award referrer + referred bonuses
    const [referral] = await tx
      .select()
      .from(referralsTable)
      .where(eq(referralsTable.referred_auth_id, params.authId))
      .for("update")
      .limit(1);

    if (referral && referral.status !== "success") {
      await tx
        .update(referralsTable)
        .set({
          status: "success",
          updated_at: now,
        })
        .where(eq(referralsTable.id, referral.id));

      const referralBonuses = await tx
        .select()
        .from(bonusesTable)
        .where(
          and(
            inArray(bonusesTable.kind, ["referral", "referred"]),
            ...activeWindowConditions(now),
          ),
        );

      for (const bonus of referralBonuses) {
        if (bonus.kind === "referral") {
          const res = await claimBonusRewardInTx(tx, {
            bonusId: bonus.id,
            authId: referral.referrer_id,
            refId: params.authId,
            note: `Referral Bonus: ${bonus.name}`,
            metadata: {
              referred_auth_id: params.authId,
              referral_id: referral.id,
              deposit_tx_id: params.depositTransactionId,
            },
          });
          if (res.claimed) totalBonusCredited += res.amount;
        } else if (bonus.kind === "referred") {
          const res = await claimBonusRewardInTx(tx, {
            bonusId: bonus.id,
            authId: params.authId,
            refId: referral.referrer_id,
            note: `Referred Welcome Bonus: ${bonus.name}`,
            metadata: {
              referrer_auth_id: referral.referrer_id,
              referral_id: referral.id,
              deposit_tx_id: params.depositTransactionId,
            },
          });
          if (res.claimed) totalBonusCredited += res.amount;
        }
      }
    }
  } catch (err) {
    logger.error("bonuses.deposit_fulfillment_failed", {
      authId: params.authId,
      depositTransactionId: params.depositTransactionId,
      error: err instanceof Error ? err.message : "Unknown error",
    });
    throw err;
  }

  return { totalBonusCredited };
}
