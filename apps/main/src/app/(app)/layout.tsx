import * as React from "react";
import { listActiveBonusesForUsers } from "@repo/bonuses/server";
import { AppShell } from "@/features/app/components/app-shell";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { getAppBettingSettings } from "@/lib/app-settings.server";

export const dynamic = "force-dynamic";

export default async function AppProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, activeBonuses] = await Promise.all([
    getAppBettingSettings(),
    listActiveBonusesForUsers().catch(() => []),
  ]);

  return (
    <AuthGuard>
      <AppShell
        lowBalanceThreshold={settings.lowBalanceThresholdRupees}
        maintenanceMode={settings.maintenanceMode}
        announcementBanner={settings.announcementBanner}
        activeBonuses={activeBonuses}
      >
        {children}
      </AppShell>
    </AuthGuard>
  );
}
