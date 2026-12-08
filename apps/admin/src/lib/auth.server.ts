import "server-only";
import type { AuthSession } from "@repo/auth/types";

const PLACEHOLDER_ADMIN_TIMESTAMP = "2026-01-01T00:00:00.000Z";

// TODO: Replace with env-based admin session verification once admin auth is implemented.
export async function getCurrentAuth(): Promise<AuthSession | null> {
  return {
    token: "admin-unauthenticated-placeholder",
    user: {
      id: "00000000-0000-0000-0000-000000000000",
      name: "Admin",
      phone: "0000000000",
      userType: "admin",
      isActive: true,
      isVerified: true,
      balance: 0,
      walletStatus: "active",
      createdAt: PLACEHOLDER_ADMIN_TIMESTAMP,
      updatedAt: PLACEHOLDER_ADMIN_TIMESTAMP,
    },
  };
}
