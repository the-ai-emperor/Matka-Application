import * as React from "react";
import { AuthGuard } from "@repo/auth/components/auth-guard";
import { MobileShell } from "@/features/app/components/mobile-shell";

export default function MobileProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <MobileShell>{children}</MobileShell>
    </AuthGuard>
  );
}
