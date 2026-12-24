import type { UserType as DbUserType } from "@repo/database/enums/user_type";
import type { WalletStatus } from "@repo/database/enums/wallet_status";

export type OtpPurpose = "user_verification" | "password_reset";

export type UserType = DbUserType;

export type { WalletStatus };

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly phone: string;
  readonly userType: UserType;
  readonly isActive: boolean;
  readonly isVerified: boolean;
  readonly balance: number;
  readonly walletStatus: WalletStatus;
  readonly isWithdrawalEnabled: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AuthSession {
  readonly user: AuthUser;
  readonly token: string;
}

export interface AdminActor {
  readonly id: string;
  readonly username: string;
  readonly userType: "admin";
}

export interface AdminSession {
  readonly user: AdminActor;
  readonly token: string;
}

export type LoginResult =
  | { readonly status: "authenticated"; readonly session: AuthSession }
  | { readonly status: "verification_required"; readonly phone: string };

export interface RegisterResult {
  readonly phone: string;
  readonly requiresVerification: true;
}

export type AuthActionResult<T = undefined> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: string };

export interface UserWalletSummary {
  readonly id: string | null;
  readonly deposit: number;
  readonly withdrawal: number;
  readonly bet: number;
  readonly betWin: number;
  readonly betRefund: number;
  readonly settlementAdd: number;
  readonly settlementSubtract: number;
  readonly bonus: number;
  readonly lockedBalance: number;
  readonly createdAt: string | null;
  readonly updatedAt: string | null;
}

export interface AdminAuthUser extends AuthUser {
  readonly pin: string;
  readonly wallet: UserWalletSummary;
}

export interface AdminDashboardUsersSummary {
  readonly activeVerifiedUsers: number;
  readonly todaySignups: number;
}

export interface AdminUsersStats {
  readonly totalUsers: number;
  readonly inactiveUsers: number;
  readonly todaySignups: number;
  readonly activeUsers: number;
}

export interface AdminUsersListResult {
  readonly users: AuthUser[];
  readonly total: number;
  readonly stats: AdminUsersStats;
}
