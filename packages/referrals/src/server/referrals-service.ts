import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { AdminActor } from "@repo/auth/types";
import { Err } from "@repo/core/errors";
import {
  db,
  getAdminUserDataScope,
  mapDbError,
  withTransaction,
  type AdminUserDataScope,
  type DbTransaction,
} from "@repo/database/server";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import { bonusClaimsTable } from "@repo/database/schema/bonuses/bonus_claims/bonus_claims.table";
import { bonusesTable } from "@repo/database/schema/bonuses/bonuses/bonuses.table";
import { referralsTable } from "@repo/database/schema/referrals/referrals/referrals.table";
import { userReferralCodesTable } from "@repo/database/schema/referrals/user_referral_codes/user_referral_codes.table";
import {
  adminListReferralsSchema,
  adminReferralIdSchema,
  completeSignupReferralSchema,
  type AdminListReferralsInput,
  type CompleteSignupReferralInput,
} from "../schemas";
import type {
  AdminReferralItem,
  AdminReferralKPIs,
  AdminReferralsListResult,
  UserInvitedFriendItem,
  UserReferralsPageData,
  UserReferralSummary,
  UserReferrerInfo,
} from "../types";
import { istDateToUtcRange } from "../utils/date";

const REFERRAL_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

function generateRandomReferralCode(): string {
  let code = "RK";
  for (let i = 0; i < 5; i += 1) {
    const idx = Math.floor(Math.random() * REFERRAL_CHARS.length);
    code += REFERRAL_CHARS[idx] ?? "X";
  }
  return code;
}

export async function ensureUserReferralCode(
  executor: DbTransaction | typeof db,
  authId: string,
): Promise<string> {
  const [existing] = await executor
    .select({ code: userReferralCodesTable.code })
    .from(userReferralCodesTable)
    .where(eq(userReferralCodesTable.auth_id, authId))
    .limit(1);

  if (existing) {
    return existing.code;
  }

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = generateRandomReferralCode();
    try {
      const [inserted] = await executor
        .insert(userReferralCodesTable)
        .values({
          auth_id: authId,
          code: candidate,
          total_referrals: 0,
        })
        .onConflictDoNothing({ target: userReferralCodesTable.auth_id })
        .returning({ code: userReferralCodesTable.code });

      if (inserted) {
        return inserted.code;
      }

      const [reread] = await executor
        .select({ code: userReferralCodesTable.code })
        .from(userReferralCodesTable)
        .where(eq(userReferralCodesTable.auth_id, authId))
        .limit(1);
      if (reread) return reread.code;
    } catch (err) {
      const mapped = mapDbError(err);
      if (mapped.mapped && mapped.code === "REFERRAL_CODE_ALREADY_EXISTS") {
        continue;
      }
      throw err;
    }
  }

  const fallbackCode = `RK${authId.replace(/-/g, "").slice(0, 5).toUpperCase()}`;
  const [fallbackRow] = await executor
    .insert(userReferralCodesTable)
    .values({
      auth_id: authId,
      code: fallbackCode,
      total_referrals: 0,
    })
    .onConflictDoNothing({ target: userReferralCodesTable.auth_id })
    .returning({ code: userReferralCodesTable.code });

  if (fallbackRow) {
    return fallbackRow.code;
  }

  const [finalRow] = await executor
    .select({ code: userReferralCodesTable.code })
    .from(userReferralCodesTable)
    .where(eq(userReferralCodesTable.auth_id, authId))
    .limit(1);

  return finalRow?.code ?? fallbackCode;
}

export async function completeSignupReferral(
  input: CompleteSignupReferralInput,
): Promise<{ applied: boolean; code: string }> {
  const parsed = completeSignupReferralSchema.parse(input);
  const cleanRefCode = parsed.referralCode?.trim().toUpperCase() || "";

  return withTransaction(async (tx) => {
    const ownCode = await ensureUserReferralCode(tx, parsed.authId);

    if (!cleanRefCode) {
      return { applied: false, code: ownCode };
    }

    const [referrer] = await tx
      .select({ authId: userReferralCodesTable.auth_id })
      .from(userReferralCodesTable)
      .where(eq(userReferralCodesTable.code, cleanRefCode))
      .limit(1);

    if (!referrer || referrer.authId === parsed.authId) {
      return { applied: false, code: ownCode };
    }

    const [inserted] = await tx
      .insert(referralsTable)
      .values({
        referrer_id: referrer.authId,
        referred_auth_id: parsed.authId,
        referral_code: cleanRefCode,
        status: "registered",
      })
      .onConflictDoNothing({ target: referralsTable.referred_auth_id })
      .returning({ id: referralsTable.id });

    if (!inserted) {
      return { applied: false, code: ownCode };
    }

    await tx
      .update(userReferralCodesTable)
      .set({
        total_referrals: sql`${userReferralCodesTable.total_referrals} + 1`,
      })
      .where(eq(userReferralCodesTable.auth_id, referrer.authId));

    return { applied: true, code: ownCode };
  });
}

export async function getAdminReferralStats(
  caller: AdminActor,
  preloadedScope?: AdminUserDataScope,
): Promise<AdminReferralKPIs> {
  assertAdmin(caller);

  const scope = preloadedScope ?? (await getAdminUserDataScope());
  const scopedType = scope === "both" ? undefined : scope;

  const [totalRows, activeReferrersRows, topRows] = await Promise.all([
    db
      .select({ total: count() })
      .from(referralsTable)
      .leftJoin(authTable, eq(referralsTable.referred_auth_id, authTable.id))
      .where(scopedType ? eq(authTable.user_type, scopedType) : undefined),
    db
      .select({ total: count() })
      .from(userReferralCodesTable)
      .leftJoin(authTable, eq(userReferralCodesTable.auth_id, authTable.id))
      .where(
        scopedType
          ? and(
              gt(userReferralCodesTable.total_referrals, 0),
              eq(authTable.user_type, scopedType),
            )
          : gt(userReferralCodesTable.total_referrals, 0),
      ),
    db
      .select({
        id: authTable.id,
        name: authTable.name,
        phone: authTable.phone,
        count: userReferralCodesTable.total_referrals,
      })
      .from(userReferralCodesTable)
      .innerJoin(authTable, eq(userReferralCodesTable.auth_id, authTable.id))
      .where(
        scopedType
          ? and(
              gt(userReferralCodesTable.total_referrals, 0),
              eq(authTable.user_type, scopedType),
            )
          : gt(userReferralCodesTable.total_referrals, 0),
      )
      .orderBy(desc(userReferralCodesTable.total_referrals))
      .limit(1),
  ]);

  const top = topRows[0];

  return {
    totalReferrals: totalRows[0]?.total ?? 0,
    totalReferrers: activeReferrersRows[0]?.total ?? 0,
    topReferrer: top
      ? {
          id: top.id,
          name: top.name,
          phone: top.phone,
          count: top.count,
        }
      : null,
  };
}

export async function listReferralsForAdmin(
  caller: AdminActor,
  input: AdminListReferralsInput,
): Promise<AdminReferralsListResult> {
  assertAdmin(caller);
  const parsed = adminListReferralsSchema.parse(input);

  const referrerAuth = alias(authTable, "referrer_auth");
  const referredAuth = alias(authTable, "referred_auth");

  const scope = await getAdminUserDataScope();

  const conditions: SQL[] = [];

  if (scope !== "both") {
    conditions.push(eq(referredAuth.user_type, scope));
  }

  if (parsed.status !== "all") {
    conditions.push(eq(referralsTable.status, parsed.status));
  }

  const { fromUtc, toUtc } = istDateToUtcRange(
    parsed.startDate,
    parsed.endDate,
  );
  if (fromUtc) {
    conditions.push(gte(referralsTable.created_at, new Date(fromUtc)));
  }
  if (toUtc) {
    conditions.push(lte(referralsTable.created_at, new Date(toUtc)));
  }

  if (parsed.search) {
    const pattern = `%${parsed.search}%`;
    const searchCond = or(
      ilike(referralsTable.referral_code, pattern),
      ilike(referrerAuth.name, pattern),
      ilike(referrerAuth.phone, pattern),
      ilike(referredAuth.name, pattern),
      ilike(referredAuth.phone, pattern),
    );
    if (searchCond) conditions.push(searchCond);
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortCol =
    parsed.sortBy === "referral_code"
      ? referralsTable.referral_code
      : parsed.sortBy === "status"
        ? referralsTable.status
        : parsed.sortBy === "referrerName"
          ? referrerAuth.name
          : parsed.sortBy === "referredUserName"
            ? referredAuth.name
            : referralsTable.created_at;

  const orderExpr =
    parsed.sortDirection === "asc" ? asc(sortCol) : desc(sortCol);
  const offset = (parsed.page - 1) * parsed.limit;

  const [rows, totalRows, stats] = await Promise.all([
    db
      .select({
        id: referralsTable.id,
        referralCode: referralsTable.referral_code,
        status: referralsTable.status,
        createdAt: referralsTable.created_at,
        referrerId: referralsTable.referrer_id,
        referrerName: referrerAuth.name,
        referrerPhone: referrerAuth.phone,
        referrerActive: referrerAuth.is_active,
        referredId: referralsTable.referred_auth_id,
        referredName: referredAuth.name,
        referredPhone: referredAuth.phone,
        referredActive: referredAuth.is_active,
      })
      .from(referralsTable)
      .leftJoin(referrerAuth, eq(referralsTable.referrer_id, referrerAuth.id))
      .leftJoin(
        referredAuth,
        eq(referralsTable.referred_auth_id, referredAuth.id),
      )
      .where(whereClause)
      .orderBy(orderExpr, desc(referralsTable.created_at))
      .limit(parsed.limit)
      .offset(offset),
    db
      .select({ total: count() })
      .from(referralsTable)
      .leftJoin(referrerAuth, eq(referralsTable.referrer_id, referrerAuth.id))
      .leftJoin(
        referredAuth,
        eq(referralsTable.referred_auth_id, referredAuth.id),
      )
      .where(whereClause),
    getAdminReferralStats(caller, scope),
  ]);

  const items: AdminReferralItem[] = rows.map((r) => ({
    id: r.id,
    referralCode: r.referralCode,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    referrer: {
      id: r.referrerId,
      name: r.referrerName ?? "Player",
      phone: r.referrerPhone ?? "",
      isActive: r.referrerActive ?? true,
    },
    referredUser: {
      id: r.referredId,
      name: r.referredName ?? "Player",
      phone: r.referredPhone ?? "",
      isActive: r.referredActive ?? true,
    },
  }));

  return {
    items,
    total: totalRows[0]?.total ?? 0,
    stats,
  };
}

export async function getReferralByIdForAdmin(
  caller: AdminActor,
  id: string,
): Promise<AdminReferralItem | null> {
  assertAdmin(caller);
  const parsed = adminReferralIdSchema.parse({ id });

  const referrerAuth = alias(authTable, "referrer_auth");
  const referredAuth = alias(authTable, "referred_auth");

  const [row] = await db
    .select({
      id: referralsTable.id,
      referralCode: referralsTable.referral_code,
      status: referralsTable.status,
      createdAt: referralsTable.created_at,
      referrerId: referralsTable.referrer_id,
      referrerName: referrerAuth.name,
      referrerPhone: referrerAuth.phone,
      referrerActive: referrerAuth.is_active,
      referredId: referralsTable.referred_auth_id,
      referredName: referredAuth.name,
      referredPhone: referredAuth.phone,
      referredActive: referredAuth.is_active,
    })
    .from(referralsTable)
    .leftJoin(referrerAuth, eq(referralsTable.referrer_id, referrerAuth.id))
    .leftJoin(
      referredAuth,
      eq(referralsTable.referred_auth_id, referredAuth.id),
    )
    .where(eq(referralsTable.id, parsed.id))
    .limit(1);

  if (!row) return null;

  return {
    id: row.id,
    referralCode: row.referralCode,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    referrer: {
      id: row.referrerId,
      name: row.referrerName ?? "Player",
      phone: row.referrerPhone ?? "",
      isActive: row.referrerActive ?? true,
    },
    referredUser: {
      id: row.referredId,
      name: row.referredName ?? "Player",
      phone: row.referredPhone ?? "",
      isActive: row.referredActive ?? true,
    },
  };
}

export async function getUserReferralSummary(
  authId: string,
): Promise<UserReferralSummary> {
  const [existingRows, earningsRows] = await Promise.all([
    db
      .select({
        code: userReferralCodesTable.code,
        totalReferrals: userReferralCodesTable.total_referrals,
      })
      .from(userReferralCodesTable)
      .where(eq(userReferralCodesTable.auth_id, authId))
      .limit(1),
    db
      .select({
        totalEarnings: sql<number>`COALESCE(SUM(${bonusClaimsTable.amount}), 0)`,
      })
      .from(bonusClaimsTable)
      .innerJoin(bonusesTable, eq(bonusClaimsTable.bonus_id, bonusesTable.id))
      .where(
        and(
          eq(bonusClaimsTable.auth_id, authId),
          sql`${bonusesTable.kind} IN ('referral', 'referred')`,
        ),
      ),
  ]);

  const totalEarningsRupees = Number(earningsRows[0]?.totalEarnings ?? 0);
  const existing = existingRows[0];

  if (existing) {
    return {
      authId,
      code: existing.code,
      totalReferrals: existing.totalReferrals,
      totalEarningsRupees,
    };
  }

  const code = await ensureUserReferralCode(db, authId);
  return {
    authId,
    code,
    totalReferrals: 0,
    totalEarningsRupees,
  };
}

export async function getUserReferralsPageData(
  authId: string,
): Promise<UserReferralsPageData> {
  const [profile, referredByRows, invitedRows] = await Promise.all([
    getUserReferralSummary(authId),
    db
      .select({
        status: referralsTable.status,
        referralCode: referralsTable.referral_code,
        referrerName: authTable.name,
      })
      .from(referralsTable)
      .leftJoin(authTable, eq(referralsTable.referrer_id, authTable.id))
      .where(eq(referralsTable.referred_auth_id, authId))
      .limit(1),
    db
      .select({
        id: referralsTable.id,
        status: referralsTable.status,
        createdAt: referralsTable.created_at,
        name: authTable.name,
        phone: authTable.phone,
      })
      .from(referralsTable)
      .leftJoin(authTable, eq(referralsTable.referred_auth_id, authTable.id))
      .where(eq(referralsTable.referrer_id, authId))
      .orderBy(desc(referralsTable.created_at)),
  ]);

  const refBy = referredByRows[0];
  const referrerInfo: UserReferrerInfo | null = refBy
    ? {
        isReferred: true,
        referrerName: refBy.referrerName ?? "Friend",
        referralCode: refBy.referralCode,
        status: refBy.status,
      }
    : null;

  const referrals: UserInvitedFriendItem[] = invitedRows.map((row) => ({
    id: row.id,
    name: row.name ?? "Player",
    phone: row.phone ?? "",
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  }));

  return {
    profile,
    referrerInfo,
    referrals,
  };
}
