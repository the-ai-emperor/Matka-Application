"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { AuthSession, AuthUser } from "../types";

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
  markInitialized: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    immer((set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isInitialized: false,
      setSession: (session) =>
        set((state) => {
          state.user = session.user;
          state.token = session.token;
          state.isAuthenticated = true;
          state.isInitialized = true;
        }),
      clearSession: () =>
        set((state) => {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
          state.isInitialized = true;
        }),
      markInitialized: () =>
        set((state) => {
          state.isInitialized = true;
        }),
    })),
    {
      name: "rk-auth-session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
