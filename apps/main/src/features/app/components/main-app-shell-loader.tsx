"use client";

import * as React from "react";
import { AuthGuard } from "@repo/auth/components/auth-guard";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { BonusItem } from "@repo/bonuses/types";
import type { LiveUsersPrediction } from "@repo/settings/live-users";
import { DEFAULT_ANNOUNCEMENT_BANNER } from "@repo/settings/registry";
import type { AnnouncementBannerData } from "@repo/settings/types";
import { AppShell } from "@/features/app/components/app-shell";
import { apiRequest } from "@/lib/api-client";

export interface AppBettingSettingsDto {
  maintenanceMode: boolean;
  defaultBidRupees: number;
  minBidRupees: number;
  lowBalanceThresholdRupees: number;
  liveOnlinePlayersCount: number;
  liveOnlinePlayersVariance: number;
  liveUsersPrediction: LiveUsersPrediction | null;
  announcementBanner: AnnouncementBannerData;
}

interface BootstrapPayload {
  settings: AppBettingSettingsDto;
  activeBonuses: BonusItem[];
}

const DEFAULT_SETTINGS: AppBettingSettingsDto = {
  maintenanceMode: false,
  defaultBidRupees: 10,
  minBidRupees: 10,
  lowBalanceThresholdRupees: 100,
  liveOnlinePlayersCount: 1000,
  liveOnlinePlayersVariance: 50,
  liveUsersPrediction: null,
  announcementBanner: DEFAULT_ANNOUNCEMENT_BANNER,
};

export function MainAppShellLoader({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = useAuthStore((s) => s.user?.id);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const [data, setData] = React.useState<BootstrapPayload>({
    settings: DEFAULT_SETTINGS,
    activeBonuses: [],
  });

  React.useEffect(() => {
    if (!isInitialized) return;
    let active = true;
    const controller = new AbortController();
    void apiRequest<BootstrapPayload>("/api/v1/app/bootstrap", {
      auth: Boolean(userId),
      signal: controller.signal,
    })
      .then((res) => {
        if (!active || controller.signal.aborted) return;
        setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
      controller.abort();
    };
  }, [isInitialized, userId]);

  return (
    <AuthGuard>
      <AppShell
        lowBalanceThreshold={data.settings.lowBalanceThresholdRupees}
        maintenanceMode={data.settings.maintenanceMode}
        announcementBanner={data.settings.announcementBanner}
        activeBonuses={data.activeBonuses}
      >
        {children}
      </AppShell>
    </AuthGuard>
  );
}
