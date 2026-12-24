"use client";

import * as React from "react";
import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { siteConfig } from "@repo/config";
import { parseApiResponse, sanitizeClientErrorMessage } from "@repo/core/http";

const CACHE_TTL_MS = 20_000;
const MAX_CACHE_ENTRIES = 80;

interface CacheEntry {
  data: unknown;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function isCacheableRequest(path: string, method: string): boolean {
  if (path.startsWith("/api/v1/auth/")) return false;
  if (path.startsWith("/api/v1/payments/")) return false;
  return method === "GET";
}

function buildCacheKey(path: string, method: string, auth: boolean): string {
  return `${auth ? "auth" : "pub"}:${method}:${path}`;
}

export function clearMainApiCache(prefix?: string): void {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.includes(`:${prefix}`)) {
      responseCache.delete(key);
    }
  }
}

export function getCachedMainApiResponse<T>(
  path: string,
  options: { auth?: boolean } = {},
): T | undefined {
  const key = buildCacheKey(path, "GET", Boolean(options.auth));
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

function readStoredToken(): string | null {
  const storeToken = useAuthStore.getState().token;
  if (storeToken) return storeToken;

  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("rk-auth-session");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { token?: unknown } };
    return typeof parsed?.state?.token === "string" && parsed.state.token
      ? parsed.state.token
      : null;
  } catch {
    return null;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  tokenOverride?: string | null;
  signal?: AbortSignal;
  skipCache?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const method = options.method ?? "GET";
  const useAuth = Boolean(options.auth);
  const cacheable =
    !options.skipCache &&
    !options.tokenOverride &&
    isCacheableRequest(path, method);
  const cacheKey = cacheable ? buildCacheKey(path, method, useAuth) : null;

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
    const token = options.tokenOverride ?? readStoredToken();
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
        clearMainApiCache();
        useAuthStore.getState().clearSession();
      }

      const data = await parseApiResponse<T>(response);

      if (cacheKey) {
        setCachedResponse(cacheKey, data);
      } else if (method !== "GET" && !path.endsWith("/list")) {
        if (path.startsWith("/api/v1/auth/")) {
          clearMainApiCache();
        } else if (
          path.startsWith("/api/v1/bets") ||
          path.startsWith("/api/v1/funds") ||
          path.startsWith("/api/v1/payments")
        ) {
          clearMainApiCache("/api/v1/funds/initial");
          clearMainApiCache("/api/v1/app/home");
        }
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

export async function toActionOutcome<T>(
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
