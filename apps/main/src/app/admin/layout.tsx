import * as React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@repo/config";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Admin Console - ${siteConfig.name}`,
  description: `Administrative dashboard for ${siteConfig.name}.`,
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentAuth();
  if (!session) {
    redirect("/login");
  }
  if (session.user.userType !== "admin") {
    redirect("/");
  }

  return (
    <AuthGuard requireAdmin>
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
