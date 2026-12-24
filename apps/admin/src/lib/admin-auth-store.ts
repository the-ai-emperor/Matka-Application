"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AdminSession, AdminActor } from "@repo/auth/types";

export interface AdminAuthState {
  admin: AdminActor | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  setSession: (session: AdminSession) => void;
  clearSession: () => void;
  markInitialized: () => void;
}

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,
      isInitialized: false,
      setSession: (session) =>
        set({
          admin: session.user,
          token: session.token,
          isAuthenticated: true,
          isInitialized: true,
        }),
      clearSession: () =>
        set({
          admin: null,
          token: null,
          isAuthenticated: false,
          isInitialized: true,
        }),
      markInitialized: () => set({ isInitialized: true }),
    }),
    {
      name: "rk-admin-auth-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        admin: state.admin,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

