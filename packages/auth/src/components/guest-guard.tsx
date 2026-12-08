"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../stores/auth-store";

export function GuestGuard({
  homeHref = "/",
  children,
}: {
  homeHref?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  React.useEffect(() => {
    if (isInitialized && isAuthenticated) {
      router.replace(homeHref);
    }
  }, [isInitialized, isAuthenticated, homeHref, router]);

  if (isInitialized && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

