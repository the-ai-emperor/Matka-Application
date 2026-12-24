"use client";

import * as React from "react";
import type { SafeActionOutcome } from "@repo/auth/lib/action-result";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { siteConfig } from "@repo/config";
import { parseApiResponse, sanitizeClientErrorMessage } from "@repo/core/http";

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
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.auth) {
    const token = options.tokenOverride ?? readStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  try {
    const response = await fetch(`${siteConfig.apps.apiUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });

    if (response.status === 401 && options.auth && !options.tokenOverride) {
      useAuthStore.getState().clearSession();
    }

    return await parseApiResponse<T>(response);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(sanitizeClientErrorMessage(err));
  }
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

  React.useEffect(() => {
    actionRef.current = actionFn;
  }, [actionFn]);

  const executeAsync = React.useCallback(async (...args: TArgs) => {
    setIsExecuting(true);
    try {
      return await actionRef.current(...args);
    } finally {
      setIsExecuting(false);
    }
  }, []);

  return { executeAsync, isExecuting };
}
