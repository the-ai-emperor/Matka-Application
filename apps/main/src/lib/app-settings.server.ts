import "server-only";
import { cache } from "react";
import type { LiveUsersPrediction } from "@repo/settings/live-users";
import { DEFAULT_ANNOUNCEMENT_BANNER } from "@repo/settings/registry";
import {
  getLiveUsersPrediction,
  getPublicSettings,
} from "@repo/settings/server";
import type { AnnouncementBannerData } from "@repo/settings/types";
import { mapPublicSettingsToUserFundsSettings } from "@repo/transactions/server";
import type { UserFundsSettings } from "@repo/transactions/types";

export interface AppBettingSettings {
  maintenanceMode: boolean;
  defaultBidRupees: number;
  minBidRupees: number;
  lowBalanceThresholdRupees: number;
  liveOnlinePlayersCount: number;
  liveOnlinePlayersVariance: number;
  liveUsersPrediction: LiveUsersPrediction;
  announcementBanner: AnnouncementBannerData;
}

function parseAnnouncementBanner(raw: unknown): AnnouncementBannerData {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_ANNOUNCEMENT_BANNER;
  }
  const obj = raw as Record<string, unknown>;
  return {
    title: typeof obj.title === "string" ? obj.title : "",
    description: typeof obj.description === "string" ? obj.description : "",
    action_link: typeof obj.action_link === "string" ? obj.action_link : "",
    action_label:
      typeof obj.action_label === "string" && obj.action_label.trim()
        ? obj.action_label
        : "Explore Now",
    is_active: obj.is_active !== false,
  };
}

export const getCachedPublicSettings = cache(async (authId?: string) => {
  return getPublicSettings(authId);
});

const getCachedLiveUsersPrediction = cache(async () => {
  return getLiveUsersPrediction();
});

export const getAppBettingSettings = cache(
  async (authId?: string): Promise<AppBettingSettings> => {
    const [settings, liveUsersPrediction] = await Promise.all([
      getCachedPublicSettings(authId),
      getCachedLiveUsersPrediction(),
    ]);
    const bySlug = new Map(settings.map((item) => [item.slug, item.value]));

    const maintenanceVal = bySlug.get("maintenance_mode");
    const defaultBidVal = bySlug.get("default_bid_rupees");
    const minBidVal = bySlug.get("min_bid_rupees");
    const lowBalanceVal = bySlug.get("low_balance_threshold_rupees");
    const liveCountVal = bySlug.get("live_online_players_count");
    const liveVarianceVal = bySlug.get("live_online_players_variance");
    const bannerVal = bySlug.get("announcement_banner");

    return {
      maintenanceMode: Boolean(maintenanceVal),
      defaultBidRupees:
        typeof defaultBidVal === "number" && defaultBidVal > 0
          ? defaultBidVal
          : 10,
      minBidRupees:
        typeof minBidVal === "number" && minBidVal > 0 ? minBidVal : 10,
      lowBalanceThresholdRupees:
        typeof lowBalanceVal === "number" && lowBalanceVal >= 0
          ? lowBalanceVal
          : 100,
      liveOnlinePlayersCount:
        typeof liveCountVal === "number" && liveCountVal > 0
          ? liveCountVal
          : 1000,
      liveOnlinePlayersVariance:
        typeof liveVarianceVal === "number" && liveVarianceVal > 0
          ? liveVarianceVal
          : 50,
      liveUsersPrediction,
      announcementBanner: parseAnnouncementBanner(bannerVal),
    };
  },
);

export const getCachedUserFundsSettings = cache(
  async (authId?: string): Promise<UserFundsSettings> => {
    const settings = await getCachedPublicSettings(authId);
    return mapPublicSettingsToUserFundsSettings(settings);
  },
);
