import * as React from "react";
import { AuthGuard } from "@repo/auth/components/auth-guard";
import { listActiveBonusesForUsers } from "@repo/bonuses/server";
import { AppShell } from "@/features/app/components/app-shell";
import { getAppBettingSettings } from "@/lib/app-settings.server";
import { getCurrentAuth } from "@/lib/auth.server";

export const dynamic = "force-dynamic";

export default async function AppProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentAuth();
  const [settings, activeBonuses] = await Promise.all([
    getAppBettingSettings(session?.user.id),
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
