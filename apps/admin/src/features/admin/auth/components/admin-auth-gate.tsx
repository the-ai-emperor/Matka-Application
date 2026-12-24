"use client";

import * as React from "react";
import type { AdminSession } from "@repo/auth/types";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { useAdminAuthStore } from "@/lib/admin-auth-store";
import { adminApiRequest } from "@/lib/api-client";
import { AdminLoginOverlay } from "./admin-login-overlay";

function readCachedAdminToken(): string | null {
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

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAdminAuthStore((s) => s.isAuthenticated);
  const isInitialized = useAdminAuthStore((s) => s.isInitialized);

  React.useEffect(() => {
    let cancelled = false;

    async function waitForHydration() {
      if (useAdminAuthStore.persist?.hasHydrated()) return;
      await Promise.race([
        new Promise<void>((resolve) => {
          const unsub = useAdminAuthStore.persist?.onFinishHydration(() => {
            unsub?.();
            resolve();
          });
          if (!unsub) resolve();
        }),
        new Promise<void>((resolve) => setTimeout(resolve, 30)),
      ]);
    }

    void (async () => {
      await waitForHydration();
      if (cancelled) return;

      const token =
        useAdminAuthStore.getState().token ?? readCachedAdminToken();
      if (!token) {
        useAdminAuthStore.getState().clearSession();
        return;
      }

      // Render immediately using the cached session, verify in the background.
      useAdminAuthStore.getState().markInitialized();

      try {
        const res = await adminApiRequest<{ session: AdminSession | null }>(
          "/api/v1/admin/auth/session",
          { auth: true, tokenOverride: token },
        );
        if (cancelled) return;
        if (res.session) {
          useAdminAuthStore.getState().setSession(res.session);
        } else {
          useAdminAuthStore.getState().clearSession();
        }
      } catch {
        // Keep current cached session on transient network error
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!isInitialized && !isAuthenticated) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return isAuthenticated ? (
    <AdminShell>{children}</AdminShell>
  ) : (
    <AdminLoginOverlay />
  );
}
