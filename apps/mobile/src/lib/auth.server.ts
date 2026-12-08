import "server-only";
import { cookies, headers } from "next/headers";
import { AUTH_CONFIG } from "@repo/auth/schemas";
import { getSessionFromToken } from "@repo/auth/server";
import type { AuthSession } from "@repo/auth/types";

async function isHttpsRequest(): Promise<boolean> {
  const hdrs = await headers();
  const forwardedProto = hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto) {
    return forwardedProto === "https";
  }
  const origin = hdrs.get("origin") ?? hdrs.get("referer");
  if (origin) {
    return origin.startsWith("https://");
  }
  return false;
}

export async function getAuthCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(AUTH_CONFIG.mobileCookieName)?.value ?? null;
}

export async function setAuthCookie(token: string): Promise<void> {
  const [store, secure] = await Promise.all([cookies(), isHttpsRequest()]);
  store.set(AUTH_CONFIG.mobileCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: AUTH_CONFIG.unlimitedCookieMaxAgeSeconds,
  });
}

export async function clearAuthCookie(): Promise<void> {
  const store = await cookies();
  store.delete(AUTH_CONFIG.mobileCookieName);
}

export async function getCurrentAuth(): Promise<AuthSession | null> {
  const token = await getAuthCookie();
  if (!token) return null;
  return getSessionFromToken(token);
}
