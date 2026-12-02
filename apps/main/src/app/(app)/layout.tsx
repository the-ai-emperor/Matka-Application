import * as React from "react";
import { AppShell } from "@/features/app/components/app-shell";
import { AuthGuard } from "@/features/auth/components/auth-guard";

export default function AppProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}

