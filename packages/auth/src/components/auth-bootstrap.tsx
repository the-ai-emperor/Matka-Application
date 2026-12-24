"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { SafeActionOutcome } from "../lib/action-result";
import { useAuthStore } from "../stores/auth-store";
import type { AuthSession } from "../types";

export interface SessionHydrationData {
  readonly session: AuthSession | null;
  readonly cookieRestored: boolean;
}

export interface AuthBootstrapProps {
  onGetSession: (input?: {
    token?: string;
  }) => Promise<SafeActionOutcome<SessionHydrationData> | undefined>;
  initialSession?: AuthSession | null;
  children: React.ReactNode;
}

function readFallbackTokenFromStorage(): string | null {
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

export function AuthBootstrap({
  onGetSession,
  initialSession,
  children,
}: AuthBootstrapProps) {
  const router = useRouter();
  const onGetSessionRef = React.useRef(onGetSession);

  React.useEffect(() => {
    onGetSessionRef.current = onGetSession;
  }, [onGetSession]);

  React.useEffect(() => {
    let cancelled = false;

    async function waitForStoreHydration(): Promise<void> {
      if (useAuthStore.persist?.hasHydrated()) return;
      await Promise.race([
        new Promise<void>((resolve) => {
          const unsub = useAuthStore.persist?.onFinishHydration(() => {
            unsub?.();
            resolve();
          });
          if (!unsub) resolve();
        }),
        new Promise<void>((resolve) => setTimeout(resolve, 50)),
      ]);
    }

    async function hydrateSession() {
      // Fast path: SSR already validated the cookie session, no extra DB call needed.
      if (initialSession) {
        await waitForStoreHydration();
        if (cancelled) return;
        const currentToken = useAuthStore.getState().token;
        if (!currentToken || currentToken === initialSession.token) {
          useAuthStore.getState().setSession(initialSession);
        } else {
          useAuthStore.getState().markInitialized();
        }
        return;
      }

      await waitForStoreHydration();
      if (cancelled) return;

      const storedToken =
        useAuthStore.getState().token ?? readFallbackTokenFromStorage();

      // Fast path: SSR confirmed no cookie session and client has no fallback token.
      if (initialSession === null && !storedToken) {
        useAuthStore.getState().clearSession();
        return;
      }

      // Render immediately using the cached session, verify in the background.
      if (storedToken && useAuthStore.getState().user) {
        useAuthStore.getState().markInitialized();
      }

      try {
        const res = await onGetSessionRef.current(
          storedToken ? { token: storedToken } : undefined,
        );
        if (cancelled) return;

        // Avoid clobbering a newer session created while getSession was in flight.
        const currentToken = useAuthStore.getState().token;
        if (currentToken && currentToken !== storedToken) {
          useAuthStore.getState().markInitialized();
          return;
        }

        if (!res || res.serverError || res.validationErrors) {
          useAuthStore.getState().markInitialized();
          return;
        }

        const payload = res.data;
        if (payload?.session) {
          useAuthStore.getState().setSession(payload.session);
          if (payload.cookieRestored) {
            router.refresh();
          }
        } else {
          useAuthStore.getState().clearSession();
        }
      } catch {
        if (!cancelled) {
          useAuthStore.getState().markInitialized();
        }
      }
    }

    void hydrateSession();

    return () => {
      cancelled = true;
    };
  }, [initialSession, router]);

  return <>{children}</>;
}
