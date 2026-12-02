import "server-only";
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { Err } from "@repo/core/errors";
import { db, mapDbError, withTransaction } from "@repo/database/server";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import { authOtpsTable } from "@repo/database/schema/auth/auth_otps/auth_otps.table";
import {
  adminCreateUserSchema,
  adminListUsersSchema,
  adminUpdateUserPinSchema,
  adminUpdateUserProfileSchema,
  adminUpdateUserStatusSchema,
  adminUserIdSchema,
  type AdminCreateUserInput,
  type AdminListUsersInput,
  type AdminUpdateUserPinInput,
  type AdminUpdateUserProfileInput,
  type AdminUpdateUserStatusInput,
} from "../schemas";
import type {
  AdminAuthUser,
  AdminUsersListResult,
  AuthUser,
} from "../types";
import { toAdminAuthUser, toAuthUser } from "./internal/mapper";

function assertAdmin(caller: AuthUser): void {
  if (caller.userType !== "admin") {
    throw Err.forbidden("Admin access required");
  }
}

export async function listUsersForAdmin(
  caller: AuthUser,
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
          : authTable.created_at;

  const orderExpr =
    parsed.sortDirection === "asc" ? asc(sortCol) : desc(sortCol);
  const offset = (parsed.page - 1) * parsed.limit;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [rows, totalRows, statsRows] = await Promise.all([
    db
      .select()
      .from(authTable)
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
      .from(authTable),
  ]);

  const statsRow = statsRows[0];

  return {
    users: rows.map(toAuthUser),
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
  caller: AuthUser,
  input: AdminCreateUserInput,
): Promise<AuthUser> {
  assertAdmin(caller);
  const parsed = adminCreateUserSchema.parse(input);

  try {
    const [created] = await db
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

    return toAuthUser(created);
  } catch (err) {
    const dbErr = mapDbError(err);
    if (dbErr.mapped && dbErr.code === "PHONE_ALREADY_EXISTS") {
      throw Err.conflict("An account with this mobile number already exists");
    }
    throw err;
  }
}

export async function getUserByIdForAdmin(
  caller: AuthUser,
  id: string,
): Promise<AdminAuthUser> {
  assertAdmin(caller);
  const parsed = adminUserIdSchema.parse({ id });

  const [row] = await db
    .select()
    .from(authTable)
    .where(eq(authTable.id, parsed.id))
    .limit(1);

  if (!row) {
    throw Err.notFound("User");
  }

  return toAdminAuthUser(row);
}

export async function updateUserProfileByAdmin(
  caller: AuthUser,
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

    return toAdminAuthUser(updated);
  } catch (err) {
    const dbErr = mapDbError(err);
    if (dbErr.mapped && dbErr.code === "PHONE_ALREADY_EXISTS") {
      throw Err.conflict("An account with this mobile number already exists");
    }
    throw err;
  }
}

export async function updateUserPinByAdmin(
  caller: AuthUser,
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

  return toAdminAuthUser(updated);
}

export async function updateUserStatusByAdmin(
  caller: AuthUser,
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

  return toAdminAuthUser(updated);
}

export async function deleteUserByAdmin(
  caller: AuthUser,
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
