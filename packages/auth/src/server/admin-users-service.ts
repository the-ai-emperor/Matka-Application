import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { Err } from "@repo/core/errors";
import {
  buildAdminUserScopeCondition,
  db,
  getAdminUserDataScope,
  mapDbError,
  withTransaction,
} from "@repo/database/server";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import { authOtpsTable } from "@repo/database/schema/auth/auth_otps/auth_otps.table";
import {
  walletTable,
  type WalletRow,
} from "@repo/database/schema/auth/wallet/wallet.table";
import {
  adminCreateUserSchema,
  adminListUsersSchema,
  adminUpdateUserPinSchema,
  adminUpdateUserProfileSchema,
  adminUpdateUserStatusSchema,
  adminUpdateUserTypeSchema,
  adminUpdateWalletStatusSchema,
  adminUpdateWalletWithdrawalSchema,
  adminUserIdSchema,
  type AdminCreateUserInput,
  type AdminListUsersInput,
  type AdminUpdateUserPinInput,
  type AdminUpdateUserProfileInput,
  type AdminUpdateUserStatusInput,
  type AdminUpdateUserTypeInput,
  type AdminUpdateWalletStatusInput,
  type AdminUpdateWalletWithdrawalInput,
} from "../schemas";
import type {
  AdminActor,
  AdminAuthUser,
  AdminDashboardUsersSummary,
  AdminUsersListResult,
  AuthUser,
} from "../types";
import { toAdminAuthUser, toAuthUser } from "./internal/mapper";

function assertAdmin(caller: AdminActor): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

async function getWalletForAuth(authId: string): Promise<WalletRow | null> {
  const [wallet] = await db
    .select()
    .from(walletTable)
    .where(eq(walletTable.auth_id, authId))
    .limit(1);

  return wallet ?? null;
}

export async function getDashboardUsersSummaryForAdmin(
  caller: AdminActor,
): Promise<AdminDashboardUsersSummary> {
  assertAdmin(caller);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  const startOfTodayIst = new Date(`${y}-${m}-${d}T00:00:00.000+05:30`);

  const scope = await getAdminUserDataScope();
  const scopeWhere = buildAdminUserScopeCondition(authTable.user_type, scope);

  const [row] = await db
    .select({
      activeVerifiedUsers: sql<number>`count(*) filter (where ${authTable.is_active} = true and ${authTable.is_verified} = true)::int`,
      todaySignups: sql<number>`count(*) filter (where ${authTable.created_at} >= ${startOfTodayIst.toISOString()}::timestamptz)::int`,
    })
    .from(authTable)
    .where(scopeWhere);

  return {
    activeVerifiedUsers: Number(row?.activeVerifiedUsers ?? 0),
    todaySignups: Number(row?.todaySignups ?? 0),
  };
}

export async function listUsersForAdmin(
  caller: AdminActor,
  input: AdminListUsersInput,
): Promise<AdminUsersListResult> {
  assertAdmin(caller);
  const parsed = adminListUsersSchema.parse(input);

  const conditions: SQL[] = [];

  if (parsed.search) {
    const pattern = `%${parsed.search}%`;
    const searchCond = or(
      ilike(authTable.name, pattern),
      ilike(authTable.phone, pattern),
    );
    if (searchCond) conditions.push(searchCond);
  }

  if (parsed.userType !== "all") {
    conditions.push(eq(authTable.user_type, parsed.userType));
  }

  if (parsed.status === "active") {
    conditions.push(eq(authTable.is_active, true));
  } else if (parsed.status === "inactive") {
    conditions.push(eq(authTable.is_active, false));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortCol =
    parsed.sortBy === "name"
      ? authTable.name
      : parsed.sortBy === "user_type"
        ? authTable.user_type
        : parsed.sortBy === "is_active"
          ? authTable.is_active
          : parsed.sortBy === "balance"
            ? sql`COALESCE(${walletTable.bonus} + ${walletTable.deposit} + ${walletTable.bet_win} + ${walletTable.bet_refund} + ${walletTable.settlement_add} - ${walletTable.withdrawal} - ${walletTable.bet} - ${walletTable.settlement_subtract} - ${walletTable.locked_balance}, 0)`
            : authTable.created_at;

  const orderExpr =
    parsed.sortDirection === "asc" ? asc(sortCol) : desc(sortCol);
  const offset = (parsed.page - 1) * parsed.limit;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const scope = await getAdminUserDataScope();
  const statsScopeWhere = buildAdminUserScopeCondition(
    authTable.user_type,
    scope,
  );

  const [rows, totalRows, statsRows] = await Promise.all([
    db
      .select({ auth: authTable, wallet: walletTable })
      .from(authTable)
      .leftJoin(walletTable, eq(authTable.id, walletTable.auth_id))
      .where(whereClause)
      .orderBy(orderExpr, desc(authTable.created_at))
      .limit(parsed.limit)
      .offset(offset),
    db.select({ total: count() }).from(authTable).where(whereClause),
    db
      .select({
        totalUsers: count(),
        inactiveUsers: sql<number>`count(*) filter (where ${authTable.is_active} = false)::int`,
        activeUsers: sql<number>`count(*) filter (where ${authTable.is_active} = true)::int`,
        todaySignups: count(
          sql`case when ${authTable.created_at} >= ${startOfToday.toISOString()}::timestamptz then 1 end`,
        ),
      })
      .from(authTable)
      .where(statsScopeWhere),
  ]);

  const statsRow = statsRows[0];

  return {
    users: rows.map((row) => toAuthUser(row.auth, row.wallet)),
    total: totalRows[0]?.total ?? 0,
    stats: {
      totalUsers: statsRow?.totalUsers ?? 0,
      inactiveUsers: Number(statsRow?.inactiveUsers ?? 0),
      activeUsers: Number(statsRow?.activeUsers ?? 0),
      todaySignups: Number(statsRow?.todaySignups ?? 0),
    },
  };
}

export async function createUserByAdmin(
  caller: AdminActor,
  input: AdminCreateUserInput,
): Promise<AuthUser> {
  assertAdmin(caller);
  const parsed = adminCreateUserSchema.parse(input);

  try {
    return await withTransaction(async (tx) => {
      const [created] = await tx
        .insert(authTable)
        .values({
          name: parsed.name,
          phone: parsed.phone,
          pin: parsed.pin,
          user_type: parsed.userType,
          is_active: true,
          is_verified: true,
        })
        .returning();

      if (!created) {
        throw Err.internal("Failed to create user");
      }

      const [wallet] = await tx
        .insert(walletTable)
        .values({ auth_id: created.id })
        .onConflictDoNothing({ target: walletTable.auth_id })
        .returning();

      return toAuthUser(created, wallet);
    });
  } catch (err) {
    const dbErr = mapDbError(err);
    if (dbErr.mapped && dbErr.code === "PHONE_ALREADY_EXISTS") {
      throw Err.conflict("An account with this mobile number already exists");
    }
    throw err;
  }
}

export async function getUserByIdForAdmin(
  caller: AdminActor,
  id: string,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUserIdSchema.parse({ id });

  const [row] = await db
    .select({ auth: authTable, wallet: walletTable })
    .from(authTable)
    .leftJoin(walletTable, eq(authTable.id, walletTable.auth_id))
    .where(eq(authTable.id, parsed.id))
    .limit(1);

  if (!row?.auth) {
    throw Err.notFound("User");
  }

  return toAdminAuthUser(row.auth, row.wallet);
}

export async function updateUserProfileByAdmin(
  caller: AdminActor,
  input: AdminUpdateUserProfileInput,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUpdateUserProfileSchema.parse(input);

  try {
    const [updated] = await db
      .update(authTable)
      .set({
        name: parsed.name,
        phone: parsed.phone,
        user_type: parsed.userType,
      })
      .where(eq(authTable.id, parsed.id))
      .returning();

    if (!updated) {
      throw Err.notFound("User");
    }

    const wallet = await getWalletForAuth(updated.id);
    return toAdminAuthUser(updated, wallet);
  } catch (err) {
    const dbErr = mapDbError(err);
    if (dbErr.mapped && dbErr.code === "PHONE_ALREADY_EXISTS") {
      throw Err.conflict("An account with this mobile number already exists");
    }
    throw err;
  }
}

export async function updateUserPinByAdmin(
  caller: AdminActor,
  input: AdminUpdateUserPinInput,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUpdateUserPinSchema.parse(input);

  const [updated] = await db
    .update(authTable)
    .set({ pin: parsed.pin })
    .where(eq(authTable.id, parsed.id))
    .returning();

  if (!updated) {
    throw Err.notFound("User");
  }

  const wallet = await getWalletForAuth(updated.id);
  return toAdminAuthUser(updated, wallet);
}

export async function updateUserStatusByAdmin(
  caller: AdminActor,
  input: AdminUpdateUserStatusInput,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUpdateUserStatusSchema.parse(input);

  const [updated] = await db
    .update(authTable)
    .set({
      is_active: parsed.isActive,
      is_verified: parsed.isVerified,
    })
    .where(eq(authTable.id, parsed.id))
    .returning();

  if (!updated) {
    throw Err.notFound("User");
  }

  const wallet = await getWalletForAuth(updated.id);
  return toAdminAuthUser(updated, wallet);
}

export async function updateUserTypeByAdmin(
  caller: AdminActor,
  input: AdminUpdateUserTypeInput,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUpdateUserTypeSchema.parse(input);

  const [updated] = await db
    .update(authTable)
    .set({ user_type: parsed.userType })
    .where(eq(authTable.id, parsed.id))
    .returning();

  if (!updated) {
    throw Err.notFound("User");
  }

  const wallet = await getWalletForAuth(updated.id);
  return toAdminAuthUser(updated, wallet);
}

export async function updateUserWalletStatusByAdmin(
  caller: AdminActor,
  input: AdminUpdateWalletStatusInput,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUpdateWalletStatusSchema.parse(input);

  await withTransaction(async (tx) => {
    const [existingUser] = await tx
      .select({ id: authTable.id })
      .from(authTable)
      .where(eq(authTable.id, parsed.id))
      .limit(1);

    if (!existingUser) {
      throw Err.notFound("User");
    }

    await tx
      .insert(walletTable)
      .values({ auth_id: parsed.id, status: parsed.status })
      .onConflictDoUpdate({
        target: walletTable.auth_id,
        set: { status: parsed.status },
      });
  });

  return getUserByIdForAdmin(caller, parsed.id);
}

export async function updateUserWithdrawalByAdmin(
  caller: AdminActor,
  input: AdminUpdateWalletWithdrawalInput,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUpdateWalletWithdrawalSchema.parse(input);

  await withTransaction(async (tx) => {
    const [existingUser] = await tx
      .select({ id: authTable.id })
      .from(authTable)
      .where(eq(authTable.id, parsed.id))
      .limit(1);

    if (!existingUser) {
      throw Err.notFound("User");
    }

    await tx
      .insert(walletTable)
      .values({
        auth_id: parsed.id,
        is_withdrawal_enabled: parsed.isWithdrawalEnabled,
      })
      .onConflictDoUpdate({
        target: walletTable.auth_id,
        set: { is_withdrawal_enabled: parsed.isWithdrawalEnabled },
      });
  });

  return getUserByIdForAdmin(caller, parsed.id);
}

export async function deleteUserByAdmin(
  caller: AdminActor,
  id: string,
): Promise<{ readonly deleted: true }> {
  assertAdmin(caller);
  const parsed = adminUserIdSchema.parse({ id });

  if (caller.id === parsed.id) {
    throw Err.badRequest("Cannot delete your own active admin account");
  }

  await withTransaction(async (tx) => {
    const [deletedRow] = await tx
      .delete(authTable)
      .where(eq(authTable.id, parsed.id))
      .returning({ phone: authTable.phone });

    if (!deletedRow) {
      throw Err.notFound("User");
    }

    await tx
      .delete(authOtpsTable)
      .where(eq(authOtpsTable.phone, deletedRow.phone));
  });

  return { deleted: true };
}
