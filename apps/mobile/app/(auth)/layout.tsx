import * as React from "react";
import Link from "next/link";
import { AuthLayoutShell } from "@repo/auth/components/auth-layout-shell";
import { GuestGuard } from "@repo/auth/components/guest-guard";
import { siteConfig } from "@repo/config";
import logo from "@repo/config/logo.png";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GuestGuard>
      <AuthLayoutShell
        appName={siteConfig.name}
        subtitle="Official Platform"
        logoSrc={logo.src}
        LinkComponent={Link}
      >
        {children}
      </AuthLayoutShell>
    </GuestGuard>
  );
}

