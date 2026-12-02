"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@repo/auth/stores/auth-store";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const userType = useAuthStore((state) => state.user?.userType);

  React.useEffect(() => {
    if (isInitialized && isAuthenticated) {
      router.replace(userType === "admin" ? "/admin" : "/");
    }
  }, [isInitialized, isAuthenticated, userType, router]);

  if (isInitialized && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
