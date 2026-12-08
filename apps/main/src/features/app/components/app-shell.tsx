"use client";

import * as React from "react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { BonusItem } from "@repo/bonuses/types";
import type { AnnouncementBannerData } from "@repo/settings/types";
import { BonusBanner } from "@/features/bonuses/components/bonus-banner";
import { AppBottomNav } from "./app-bottom-nav";
import { AppNavbar } from "./app-navbar";
import { AppSettingsNotices } from "./app-settings-notices";

export function AppShell({
  children,
  lowBalanceThreshold = 100,
  maintenanceMode = false,
  announcementBanner = null,
  activeBonuses = [],
}: {
  children: React.ReactNode;
  lowBalanceThreshold?: number;
  maintenanceMode?: boolean;
  announcementBanner?: AnnouncementBannerData | null;
  activeBonuses?: BonusItem[];
}) {
  const user = useAuthStore((state) => state.user);
  const isActive = user?.isActive ?? true;

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background text-foreground selection:bg-primary/20">
      <div className="flex h-full max-w-full min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <AppNavbar lowBalanceThreshold={lowBalanceThreshold} />
        <main className="flex w-full max-w-full flex-1 flex-col px-3 py-4 pb-24 sm:px-4 md:px-6">
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-3">
            <AppSettingsNotices
              maintenanceMode={maintenanceMode}
              banner={announcementBanner}
            />
            {isActive && <BonusBanner bonuses={activeBonuses} />}
            {children}
          </div>
        </main>
      </div>
      <AppBottomNav />
    </div>
  );
}
