"use client";

import * as React from "react";
import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import { siteConfig } from "@repo/config";
import { parseApiResponse, sanitizeClientErrorMessage } from "@repo/core/http";
import { useAdminAuthStore } from "./admin-auth-store";

const CACHE_TTL_MS = 30_000;
const MAX_CACHE_ENTRIES = 100;

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();

const READ_POST_SUFFIXES = [
  "/list",
  "/stats",
  "/get",
  "/by-id",
  "/by-date",
  "/dashboard",
  "/overview",
  "/list-summary",
  "/details",
  "/detail",
  "/dashboard-summary",
] as const;

function isCacheableAdminRequest(path: string, method: string): boolean {
  if (path.startsWith("/api/v1/admin/auth/")) return false;
  if (method === "GET") return true;
  if (method !== "POST") return false;
  const cleanPath = path.split("?")[0] ?? path;
  return READ_POST_SUFFIXES.some((suffix) => cleanPath.endsWith(suffix));
}

function getDomainPrefix(path: string): string {
  const parts = (path.split("?")[0] ?? path).split("/").filter(Boolean);
  // /api/v1/admin/<domain>/...
  if (parts[0] === "api" && parts[1] === "v1" && parts[2] === "admin" && parts[3]) {
    return `/api/v1/admin/${parts[3]}`;
  }
  return path;
}

function buildCacheKey(
  path: string,
  method: string,
  body: unknown,
  auth: boolean,
): string {
  const serializedBody = body !== undefined ? JSON.stringify(body) : "";
  return `${auth ? "auth" : "pub"}:${method}:${path}:${serializedBody}`;
}

export function clearAdminApiCache(prefix?: string): void {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.includes(`:${prefix}/`) || key.includes(`:${prefix}:`) || key.includes(`:${prefix}?`)) {
      responseCache.delete(key);
    }
  }
}

export function getCachedAdminApiResponse<T>(
  path: string,
  body?: unknown,
  options: { method?: "GET" | "POST"; auth?: boolean } = {},
): T | undefined {
  const method = options.method ?? (body !== undefined ? "POST" : "GET");
  const auth = options.auth !== false;
  const key = buildCacheKey(path, method, body, auth);
  const entry = responseCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return undefined;
  }
  return entry.data as T;
}

function setCachedResponse(key: string, data: unknown): void {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) {
      responseCache.delete(oldestKey);
    }
  }
  responseCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

function invalidateAfterMutation(path: string): void {
  if (path.startsWith("/api/v1/admin/auth/")) {
    clearAdminApiCache();
    return;
  }
  const domain = getDomainPrefix(path);
  clearAdminApiCache(domain);
  clearAdminApiCache("/api/v1/admin/dashboard");
  if (domain === "/api/v1/admin/results") {
    clearAdminApiCache("/api/v1/admin/markets");
    clearAdminApiCache("/api/v1/admin/bids");
  }
  if (domain === "/api/v1/admin/payments") {
    clearAdminApiCache("/api/v1/admin/transactions");
  }
  if (domain === "/api/v1/admin/settings") {
    clearAdminApiCache("/api/v1/admin/settings");
  }
}

function readStoredAdminToken(): string | null {
  const storeToken = useAdminAuthStore.getState().token;
  if (storeToken) return storeToken;

  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("rk-admin-auth-session");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { token?: unknown } };
    return typeof parsed?.state?.token === "string" && parsed.state.token
      ? parsed.state.token
      : null;
  } catch {
    return null;
  }
}

export interface AdminApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  tokenOverride?: string | null;
  signal?: AbortSignal;
  skipCache?: boolean;
}

export async function adminApiRequest<T>(
  path: string,
  options: AdminApiRequestOptions = {},
): Promise<T> {
  const method = options.method ?? "GET";
  const useAuth = options.auth !== false;
  const cacheable =
    !options.skipCache &&
    !options.tokenOverride &&
    isCacheableAdminRequest(path, method);
  const cacheKey = cacheable
    ? buildCacheKey(path, method, options.body, useAuth)
    : null;

  if (cacheKey) {
    const cached = responseCache.get(cacheKey);
    if (cached && Date.now() <= cached.expiresAt) {
      return cached.data as T;
    }
    if (cached) {
      responseCache.delete(cacheKey);
    }

    const existing = inFlightRequests.get(cacheKey);
    if (existing) {
      return (await existing) as T;
    }
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (useAuth) {
    const token = options.tokenOverride ?? readStoredAdminToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const execute = async (): Promise<T> => {
    try {
      const response = await fetch(`${siteConfig.apps.apiUrl}${path}`, {
        method,
        headers,
        body:
          options.body !== undefined ? JSON.stringify(options.body) : undefined,
        // Do not bind a single caller's AbortSignal to a shared deduplicated request.
        signal: cacheKey ? undefined : options.signal,
      });

      if (response.status === 401 && useAuth && !options.tokenOverride) {
        clearAdminApiCache();
        useAdminAuthStore.getState().clearSession();
      }

      const data = await parseApiResponse<T>(response);

      if (cacheKey) {
        setCachedResponse(cacheKey, data);
      } else if (method !== "GET" && !isCacheableAdminRequest(path, method)) {
        invalidateAfterMutation(path);
      }

      return data;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
      throw new Error(sanitizeClientErrorMessage(err), { cause: err });
    }
  };

  if (!cacheKey) {
    return execute();
  }

  const promise = execute().finally(() => {
    inFlightRequests.delete(cacheKey);
  });
  inFlightRequests.set(cacheKey, promise);
  return promise;
}

export async function toAdminActionOutcome<T>(
  fn: () => Promise<T>,
): Promise<SafeActionOutcome<T>> {
  try {
    const data = await fn();
    return { data };
  } catch (err) {
    return {
      serverError: {
        message: sanitizeClientErrorMessage(err),
      },
    };
  }
}

export function useApiAction<TArgs extends unknown[], TData>(
  actionFn: (...args: TArgs) => Promise<SafeActionOutcome<TData>>,
) {
  const [isExecuting, setIsExecuting] = React.useState(false);
  const actionRef = React.useRef(actionFn);
  const requestIdRef = React.useRef(0);

  React.useEffect(() => {
    actionRef.current = actionFn;
  }, [actionFn]);

  const executeAsync = React.useCallback(async (...args: TArgs) => {
    const reqId = ++requestIdRef.current;
    setIsExecuting(true);
    try {
      return await actionRef.current(...args);
    } finally {
      if (requestIdRef.current === reqId) {
        setIsExecuting(false);
      }
    }
  }, []);

  return { executeAsync, isExecuting };
}

