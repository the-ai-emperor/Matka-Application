import "server-only";
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { Err } from "@repo/core/errors";
import { db, mapDbError } from "@repo/database/server";
import { authTable } from "@repo/database/schema/auth/auth/auth.table";
import {
  adminCreateUserSchema,
  adminListUsersSchema,
  type AdminCreateUserInput,
  type AdminListUsersInput,
} from "../schemas";
import type { AdminUsersListResult, AuthUser } from "../types";
import { toAuthUser } from "./internal/mapper";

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
