"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconAlertTriangle,
  IconArrowRight,
  IconSparkles,
} from "@tabler/icons-react";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { AnnouncementBannerData } from "@repo/settings/types";

export interface AppSettingsNoticesProps {
  maintenanceMode?: boolean;
  banner?: AnnouncementBannerData | null;
}

export function AppSettingsNotices({
  maintenanceMode = false,
  banner = null,
}: AppSettingsNoticesProps) {
  const user = useAuthStore((state) => state.user);
  const isActive = user?.isActive ?? true;

  const showMaintenance = isActive && maintenanceMode;
  const hasBanner = Boolean(
    isActive && banner?.title?.trim() && banner.is_active !== false,
  );

  if (!showMaintenance && !hasBanner) {
    return null;
  }

  const rawLink = banner?.action_link?.trim() || "";
  const isExternalLink = /^https?:\/\//i.test(rawLink);

  return (
    <div className="mb-1 space-y-2.5 select-none">
      {showMaintenance && (
        <div className="flex animate-pulse items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-600 shadow-xs dark:text-amber-400">
          <IconAlertTriangle className="size-4 shrink-0 stroke-[2.5]" />
          <div className="flex-1 leading-tight font-medium">
            <span className="font-bold">Maintenance Notice:</span> Betting
            actions are temporarily restricted for system updates.
          </div>
        </div>
      )}

      {hasBanner && banner && (
        <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-primary/5 to-card p-3.5 shadow-sm">
          <div className="pointer-events-none absolute -top-8 -right-8 size-24 rounded-full bg-primary/10 blur-xl" />

          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <IconSparkles className="size-4 stroke-[2.5]" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <h4 className="font-heading text-xs leading-snug font-extrabold tracking-tight text-foreground sm:text-sm">
                {banner.title}
              </h4>
              {banner.description && (
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {banner.description}
                </p>
              )}

              {rawLink && (
                <div className="pt-1.5">
                  {isExternalLink ? (
                    <a
                      href={rawLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95"
                    >
                      <span>{banner.action_label || "View Details"}</span>
                      <IconArrowRight className="size-3 stroke-[2.5]" />
                    </a>
                  ) : (
                    <Link
                      href={rawLink}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-95"
                    >
                      <span>{banner.action_label || "View Details"}</span>
                      <IconArrowRight className="size-3 stroke-[2.5]" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

