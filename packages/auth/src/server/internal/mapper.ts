import "server-only";
import type { AuthRow } from "@repo/database/schema/auth/auth/auth.table";
import type { WalletRow } from "@repo/database/schema/auth/wallet/wallet.table";
import { calculateWalletBalance } from "../../lib/wallet";
import type { AdminAuthUser, AuthUser, UserType } from "../../types";

export function normalizeDbUserType(raw: string): UserType {
  return raw === "demo" ? "demo" : "user";
}

export function toAuthUser(row: AuthRow, wallet?: WalletRow | null): AuthUser {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    userType: normalizeDbUserType(row.user_type),
    isActive: row.is_active,
    isVerified: row.is_verified,
    balance: calculateWalletBalance(wallet),
    walletStatus: wallet?.status ?? "active",
    isWithdrawalEnabled: wallet?.is_withdrawal_enabled ?? true,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export function toAdminAuthUser(
  row: AuthRow,
  wallet?: WalletRow | null,
): AdminAuthUser {
  return {
    ...toAuthUser(row, wallet),
    pin: row.pin,
  };
}
