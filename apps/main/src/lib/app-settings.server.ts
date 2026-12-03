import "server-only";
import { getPublicSettings } from "@repo/settings/server";

export interface AppBettingSettings {
  maintenanceMode: boolean;
  defaultBidRupees: number;
  minBidRupees: number;
  lowBalanceThresholdRupees: number;
  liveOnlinePlayersCount: number;
  liveOnlinePlayersVariance: number;
}

export async function getAppBettingSettings(
  authId?: string,
): Promise<AppBettingSettings> {
  const settings = await getPublicSettings(authId);
  const bySlug = new Map(settings.map((item) => [item.slug, item.value]));

  const maintenanceVal = bySlug.get("maintenance_mode");
  const defaultBidVal = bySlug.get("default_bid_rupees");
  const minBidVal = bySlug.get("min_bid_rupees");
  const lowBalanceVal = bySlug.get("low_balance_threshold_rupees");
  const liveCountVal = bySlug.get("live_online_players_count");
  const liveVarianceVal = bySlug.get("live_online_players_variance");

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
  };
}
