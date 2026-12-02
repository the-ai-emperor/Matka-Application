import "server-only";
import { cookies } from "next/headers";
import { AUTH_CONFIG } from "@repo/auth/schemas";
import { getSessionFromToken } from "@repo/auth/server";
import type { AuthSession } from "@repo/auth/types";

const TEN_YEARS_SECONDS = 60 * 60 * 24 * 365 * 10;

export async function getAuthCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(AUTH_CONFIG.cookieName)?.value ?? null;
}

export async function setAuthCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(AUTH_CONFIG.cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TEN_YEARS_SECONDS,
  });
}

export async function clearAuthCookie(): Promise<void> {
  const store = await cookies();
  store.delete(AUTH_CONFIG.cookieName);
}

export async function getCurrentAuth(): Promise<AuthSession | null> {
  const token = await getAuthCookie();
  if (!token) return null;
  return getSessionFromToken(token);
}
