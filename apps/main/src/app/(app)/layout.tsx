import * as React from "react";
import { AppShell } from "@/features/app/components/app-shell";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { getAppBettingSettings } from "@/lib/app-settings.server";

export const dynamic = "force-dynamic";

export default async function AppProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getAppBettingSettings();

  return (
    <AuthGuard>
      <AppShell lowBalanceThreshold={settings.lowBalanceThresholdRupees}>
        {children}
      </AppShell>
    </AuthGuard>
  );
}
