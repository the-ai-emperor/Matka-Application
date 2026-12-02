"use client";

import * as React from "react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import { getSessionAction } from "../actions/auth.actions";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      const storedToken = useAuthStore.getState().token;
      try {
        const res = await getSessionAction(
          storedToken ? { token: storedToken } : undefined,
        );
        if (cancelled) return;

        if (res?.data) {
          useAuthStore.getState().setSession(res.data);
        } else {
          useAuthStore.getState().clearSession();
        }
      } catch {
        if (!cancelled) {
          useAuthStore.getState().clearSession();
        }
      }
    }

    void hydrateSession();

    return () => {
      cancelled = true;
    };
  }, []);

  return <>{children}</>;
}
