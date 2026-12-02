import * as React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@repo/config";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { AuthGuard } from "@/features/auth/components/auth-guard";

export const metadata: Metadata = {
  title: `Admin Console - ${siteConfig.name}`,
  description: `Administrative dashboard for ${siteConfig.name}.`,
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard requireAdmin>
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}

