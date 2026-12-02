export type OtpPurpose = "user_verification" | "password_reset";

export type UserType = "admin" | "user" | "demo";

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly phone: string;
  readonly userType: UserType;
  readonly isActive: boolean;
  readonly isVerified: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AuthSession {
  readonly user: AuthUser;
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

export interface AdminAuthUser extends AuthUser {
  readonly pin: string;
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
