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
    wallet: {
      id: wallet?.id ?? null,
      deposit: Number(wallet?.deposit ?? 0),
      withdrawal: Number(wallet?.withdrawal ?? 0),
      bet: Number(wallet?.bet ?? 0),
      betWin: Number(wallet?.bet_win ?? 0),
      betRefund: Number(wallet?.bet_refund ?? 0),
      settlementAdd: Number(wallet?.settlement_add ?? 0),
      settlementSubtract: Number(wallet?.settlement_subtract ?? 0),
      bonus: Number(wallet?.bonus ?? 0),
      lockedBalance: Number(wallet?.locked_balance ?? 0),
      createdAt: wallet?.created_at.toISOString() ?? null,
      updatedAt: wallet?.updated_at.toISOString() ?? null,
    },
  };
}
