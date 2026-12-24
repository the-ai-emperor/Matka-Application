import { Hono } from "hono";
import { listActiveBonusesForUsers } from "@repo/bonuses/server";
import { getUserMarketsData } from "@repo/markets/server";
import { getUserReferralSummary } from "@repo/referrals/server";
import { getPublicSettings, getSupportSettings } from "@repo/settings/server";
import { mapPublicSettingsToUserFundsSettings } from "@repo/transactions/server";
import {
  buildAppBettingSettings,
  getAppBettingSettings,
  getCachedGlobalPublicSettings,
  getCachedLiveUsersPrediction,
} from "../../lib/app-settings";
import { ok } from "../../lib/http";
import { withPublicCache } from "../../lib/public-cache";
import type { AppEnv } from "../../lib/types";
import { optionalUser } from "../../middleware/auth";

export const bonusesV1Routes = new Hono<AppEnv>();

bonusesV1Routes.get("/", async (c) => {
  const bonuses = await withPublicCache(
    "bonuses:active",
    () => listActiveBonusesForUsers(),
    30_000,
  );
  return ok(c, bonuses, {
    cacheControl: "public, max-age=60, stale-while-revalidate=120",
  });
});

export const appBootstrapV1Routes = new Hono<AppEnv>();

appBootstrapV1Routes.use("*", optionalUser);

appBootstrapV1Routes.get("/settings", async (c) => {
  const user = c.get("user");
  const settings = await getAppBettingSettings(user?.id);
  return ok(c, settings, {
    cacheControl: user
      ? "private, no-store"
      : "public, max-age=30, stale-while-revalidate=60",
  });
});

appBootstrapV1Routes.get("/bootstrap", async (c) => {
  const user = c.get("user");
  const [settings, activeBonuses] = await Promise.all([
    getAppBettingSettings(user?.id),
    withPublicCache(
      "bonuses:active",
      () => listActiveBonusesForUsers().catch(() => []),
      30_000,
    ),
  ]);
  return ok(
    c,
    { settings, activeBonuses },
    {
      cacheControl: user
        ? "private, no-store"
        : "public, max-age=15, stale-while-revalidate=30",
    },
  );
});

appBootstrapV1Routes.get("/home", async (c) => {
  const user = c.get("user");
  const [
    marketsData,
    publicSettings,
    liveUsersPrediction,
    referralSummary,
    activeBonuses,
  ] = await Promise.all([
    withPublicCache("markets:user-data", () => getUserMarketsData(), 10_000),
    user?.id ? getPublicSettings(user.id) : getCachedGlobalPublicSettings(),
    getCachedLiveUsersPrediction(),
    user
      ? getUserReferralSummary(user.id).catch(() => null)
      : Promise.resolve(null),
    withPublicCache(
      "bonuses:active",
      () => listActiveBonusesForUsers().catch(() => []),
      30_000,
    ),
  ]);
  const settings = buildAppBettingSettings(publicSettings, liveUsersPrediction);
  const fundsSettings = mapPublicSettingsToUserFundsSettings(publicSettings);
  return ok(
    c,
    {
      marketsData,
      settings,
      fundsSettings,
      referralCode: referralSummary?.code ?? null,
      activeBonuses,
    },
    {
      cacheControl: user
        ? "private, no-store"
        : "public, max-age=15, stale-while-revalidate=30",
    },
  );
});

function readCleanSetting(raw: unknown): string | undefined {
  if (raw === null || raw === undefined) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  if (lower === "null" || lower === "undefined") return undefined;
  return trimmed;
}

appBootstrapV1Routes.get("/support", async (c) => {
  const data = await withPublicCache(
    "settings:support",
    async () => {
      const items = await getSupportSettings();
      const map = new Map<string, string>();

      for (const item of items) {
        const cleanVal = readCleanSetting(
          typeof item.rawValue === "string" ? item.rawValue : item.value,
        );
        if (!cleanVal) continue;
        map.set(item.slug, cleanVal);
      }

      return {
        whatsappNumber: map.get("whatsapp_number"),
        whatsappLink: map.get("whatsapp_link"),
        whatsappCommunity: map.get("whatsapp_community"),
        telegramLink: map.get("telegram_link"),
        instagramLink: map.get("instagram_link"),
        youtubeLink: map.get("youtube_link"),
        supportPhone: map.get("support_phone"),
        supportEmail: map.get("support_email"),
        supportWorkingHours: map.get("support_working_hours"),
      };
    },
    60_000,
  );

  return ok(c, data, {
    cacheControl: "public, max-age=60, stale-while-revalidate=120",
  });
});
