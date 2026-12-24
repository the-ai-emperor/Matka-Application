import {
  getDefaultGameRates,
  getUserMarketsData,
  type UserMarketsData,
} from "@repo/markets/server";
import type { GameRate } from "@repo/markets/types";
import type { LiveUsersPrediction } from "@repo/settings/live-users";
import type { SettingParsedValue } from "@repo/settings/types";
import {
  getCachedGlobalPublicSettings,
  getCachedLiveUsersPrediction,
} from "./app-settings";
import { withPublicCache } from "./public-cache";

export interface LandingSupportConfig {
  whatsappNumber: string;
  whatsappLink: string;
  telegramLink: string;
  instagramLink: string;
  youtubeLink: string;
  supportPhone: string;
  supportEmail: string;
  supportWorkingHours: string;
}

export interface PublicSettingsPayload {
  settings: Record<string, SettingParsedValue>;
  support: LandingSupportConfig;
  liveUsersPrediction: LiveUsersPrediction;
  fetchedAt: number;
}

export interface LandingPayload extends UserMarketsData {
  defaultRates: GameRate[];
  support: LandingSupportConfig;
  liveUsersPrediction: LiveUsersPrediction;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function extractSupportConfig(
  bySlug: ReadonlyMap<string, SettingParsedValue>,
): LandingSupportConfig {
  return {
    whatsappNumber: asString(bySlug.get("whatsapp_number")),
    whatsappLink: asString(bySlug.get("whatsapp_link")),
    telegramLink: asString(bySlug.get("telegram_link")),
    instagramLink: asString(bySlug.get("instagram_link")),
    youtubeLink: asString(bySlug.get("youtube_link")),
    supportPhone: asString(bySlug.get("support_phone")),
    supportEmail: asString(bySlug.get("support_email")),
    supportWorkingHours: asString(bySlug.get("support_working_hours")),
  };
}

export async function getPublicSettingsPayload(): Promise<PublicSettingsPayload> {
  const [publicSettings, liveUsersPrediction] = await Promise.all([
    getCachedGlobalPublicSettings(),
    getCachedLiveUsersPrediction(),
  ]);
  const bySlug = new Map(publicSettings.map((item) => [item.slug, item.value]));

  return {
    settings: Object.fromEntries(bySlug),
    support: extractSupportConfig(bySlug),
    liveUsersPrediction,
    fetchedAt: Date.now(),
  };
}

export async function getDefaultGameRatesPayload(): Promise<{
  rates: GameRate[];
  fetchedAt: number;
}> {
  const rates = await withPublicCache(
    "public:game-rates",
    () => getDefaultGameRates(),
    30_000,
  );
  return {
    rates,
    fetchedAt: Date.now(),
  };
}

export async function getLandingPayload(): Promise<LandingPayload> {
  const [marketsData, defaultRates, publicSettings, liveUsersPrediction] =
    await Promise.all([
      withPublicCache("markets:user-data", () => getUserMarketsData(), 10_000),
      withPublicCache("public:game-rates", () => getDefaultGameRates(), 30_000),
      getCachedGlobalPublicSettings(),
      getCachedLiveUsersPrediction(),
    ]);

  const bySlug = new Map(publicSettings.map((item) => [item.slug, item.value]));

  return {
    ...marketsData,
    defaultRates,
    support: extractSupportConfig(bySlug),
    liveUsersPrediction,
  };
}

