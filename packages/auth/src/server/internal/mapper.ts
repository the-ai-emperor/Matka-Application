import "server-only";
import type { AuthRow } from "@repo/database/schema/auth/auth/auth.table";
import type { AdminAuthUser, AuthUser } from "../../types";

export function toAuthUser(row: AuthRow): AuthUser {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    userType: row.user_type,
    isActive: row.is_active,
    isVerified: row.is_verified,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export function toAdminAuthUser(row: AuthRow): AdminAuthUser {
  return {
    ...toAuthUser(row),
    pin: row.pin,
  };
}
