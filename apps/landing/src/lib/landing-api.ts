import { siteConfig } from "@repo/config";
import { parseApiResponse, sanitizeClientErrorMessage } from "@repo/core/http";
import type {
  GameRate,
  Market,
  MarketHoliday,
  MarketResult,
  ResultStatus,
  UserMarketsData,
} from "@repo/markets/types";
import {
  computeMarketStatus,
  computeResultStatus,
  formatResultString,
  formatTimeTo12Hour,
} from "@repo/markets/utils";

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

export const EMPTY_SUPPORT_CONFIG: LandingSupportConfig = {
  whatsappNumber: "",
  whatsappLink: "",
  telegramLink: "",
  instagramLink: "",
  youtubeLink: "",
  supportPhone: "",
  supportEmail: "",
  supportWorkingHours: "",
};

export interface PublicSettingsApiPayload {
  settings: Record<string, string | number | boolean | Record<string, unknown>>;
  support: LandingSupportConfig;
  fetchedAt: number;
}

export interface DefaultGameRatesApiPayload {
  rates: GameRate[];
  fetchedAt: number;
}

export interface FormattedLandingResult {
  display: string;
  status: ResultStatus;
}

export interface MarketTimingDisplay {
  status: "open" | "running" | "closed" | "holiday" | "inactive";
  label: string;
  badgeClass: string;
  openTimeFormatted: string;
  closeTimeFormatted: string;
}

async function fetchJsonEndpoint<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  try {
    const response = await fetch(`${siteConfig.apps.apiUrl}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });

    return await parseApiResponse<T>(response);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(sanitizeClientErrorMessage(err), { cause: err });
  }
}

export function fetchLiveMarketsApi(
  signal?: AbortSignal,
): Promise<UserMarketsData> {
  return fetchJsonEndpoint<UserMarketsData>("/api/v1/markets", signal);
}

export function fetchDefaultGameRatesApi(
  signal?: AbortSignal,
): Promise<DefaultGameRatesApiPayload> {
  return fetchJsonEndpoint<DefaultGameRatesApiPayload>(
    "/api/v1/game-rates",
    signal,
  );
}

export function fetchPublicSettingsApi(
  signal?: AbortSignal,
): Promise<PublicSettingsApiPayload> {
  return fetchJsonEndpoint<PublicSettingsApiPayload>(
    "/api/v1/settings",
    signal,
  );
}

export function formatLandingResult(
  result?: MarketResult | null,
): FormattedLandingResult {
  if (!result) {
    return { display: "***-**-***", status: "pending" };
  }

  const status = computeResultStatus(result);
  if (status === "pending") {
    return { display: "***-**-***", status };
  }

  return {
    display: formatResultString(result),
    status,
  };
}

export function getMarketDisplayStatus(
  market: Market,
  holidays: MarketHoliday[],
  result?: MarketResult | null,
  now: Date = new Date(),
): MarketTimingDisplay {
  const computed = computeMarketStatus(market, holidays, result, now);

  if (computed.status === "holiday") {
    return {
      status: "holiday",
      label: "Holiday",
      badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-400",
      openTimeFormatted:
        computed.formattedOpenTime || formatTimeTo12Hour(market.openingTime),
      closeTimeFormatted:
        computed.formattedCloseTime || formatTimeTo12Hour(market.closingTime),
    };
  }

  if (computed.status === "inactive" || computed.status === "closed") {
    return {
      status: computed.status,
      label: computed.status === "inactive" ? "Inactive" : "Closed for Today",
      badgeClass: "border-red-500/40 bg-red-500/10 text-red-400",
      openTimeFormatted:
        computed.formattedOpenTime || formatTimeTo12Hour(market.openingTime),
      closeTimeFormatted:
        computed.formattedCloseTime || formatTimeTo12Hour(market.closingTime),
    };
  }

  if (computed.status === "running") {
    return {
      status: "running",
      label: "Running",
      badgeClass: "border-sky-500/40 bg-sky-500/10 text-sky-400",
      openTimeFormatted:
        computed.formattedOpenTime || formatTimeTo12Hour(market.openingTime),
      closeTimeFormatted:
        computed.formattedCloseTime || formatTimeTo12Hour(market.closingTime),
    };
  }

  return {
    status: "open",
    label: "Market Open",
    badgeClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
    openTimeFormatted:
      computed.formattedOpenTime || formatTimeTo12Hour(market.openingTime),
    closeTimeFormatted:
      computed.formattedCloseTime || formatTimeTo12Hour(market.closingTime),
  };
}

export function formatUrl(url: string): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function cleanPhoneDigits(phone: string): string {
  return (phone || "").replace(/\D/g, "");
}

export function formatPhoneDisplay(phone: string): string {
  const trimmed = (phone || "").trim();
  if (!trimmed) return "";

  const digits = cleanPhoneDigits(trimmed);
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  return trimmed;
}

export function getEffectiveWhatsappLink(
  support: Pick<LandingSupportConfig, "whatsappLink" | "whatsappNumber">,
): string {
  if (support.whatsappLink.trim()) {
    return formatUrl(support.whatsappLink);
  }
  if (support.whatsappNumber.trim()) {
    const digits = cleanPhoneDigits(support.whatsappNumber);
    if (digits) {
      return `https://wa.me/${digits}`;
    }
  }
  return "";
}

export interface LandingRateRow {
  type: string;
  bet: number;
  win: number;
  ratio: string;
  highlight: boolean;
}

export function resolveDisplayRates(rates: GameRate[]): LandingRateRow[] {
  return rates
    .filter(
      (rate) => rate.marketId === null && rate.isActive && !rate.isDeleted,
    )
    .map((rate) => ({
      type: rate.gameName,
      bet: rate.baseValue,
      win: rate.rateValue,
      ratio:
        rate.baseValue > 0
          ? `1:${Math.round(rate.rateValue / rate.baseValue)}`
          : "",
      highlight: rate.isFeatured || rate.gameType === "full_sangam",
    }));
}

export function buildAbsoluteAssetUrl(base: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedBase = base.replace(/\/+$/, "");
  const normalizedPath = pathOrUrl.startsWith("/")
    ? pathOrUrl
    : `/${pathOrUrl}`;
  return `${normalizedBase}${normalizedPath}`;
}
