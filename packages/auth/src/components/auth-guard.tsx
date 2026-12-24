"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { IconLoader2 } from "@tabler/icons-react";
import { useAuthStore } from "../stores/auth-store";

export function AuthGuard({
  loginHref = "/login",
  children,
}: {
  loginHref?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  React.useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) {
      router.replace(loginHref);
    }
  }, [isInitialized, isAuthenticated, loginHref, router]);

  if (!isInitialized && !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <IconLoader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <IconLoader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
