import * as React from "react";
import { AuthGuard } from "@repo/auth/components/auth-guard";

export default function MobileProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthGuard>{children}</AuthGuard>;
}

