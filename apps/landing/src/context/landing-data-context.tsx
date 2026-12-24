"use client";

import * as React from "react";
import { sanitizeClientErrorMessage } from "@repo/core/http";
import type {
  GameRate,
  Market,
  MarketHoliday,
  MarketResult,
} from "@repo/markets/types";
import {
  EMPTY_SUPPORT_CONFIG,
  fetchDefaultGameRatesApi,
  fetchLiveMarketsApi,
  fetchPublicSettingsApi,
  formatUrl,
  getEffectiveWhatsappLink,
  type LandingSupportConfig,
} from "@/lib/landing-api";

const MARKETS_REFRESH_INTERVAL_MS = 25_000;
const CLOCK_TICK_MS = 15_000;

export interface LandingDataContextValue {
  markets: Market[];
  holidays: MarketHoliday[];
  rates: GameRate[];
  resultsMap: Record<string, MarketResult>;
  support: LandingSupportConfig;
  now: Date;
  whatsappLink: string;
  telegramLink: string;
  instagramLink: string;
  youtubeLink: string;
  hasWhatsapp: boolean;
  hasTelegram: boolean;
  hasInstagram: boolean;
  hasYoutube: boolean;
  hasPhone: boolean;
  hasEmail: boolean;
  hasWorkingHours: boolean;
  hasAnySupport: boolean;
  isLoading: boolean;
  isRatesLoading: boolean;
  isSettingsLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => void;
}

const LandingDataContext = React.createContext<LandingDataContextValue | null>(
  null,
);

const toSec = (t?: string): number => {
  if (!t) return 0;
  const [h, m, s] = t.split(":");
  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
};

export function LandingDataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [markets, setMarkets] = React.useState<Market[]>([]);
  const [holidays, setHolidays] = React.useState<MarketHoliday[]>([]);
  const [resultsMap, setResultsMap] = React.useState<
    Record<string, MarketResult>
  >({});
  const [rates, setRates] = React.useState<GameRate[]>([]);
  const [support, setSupport] =
    React.useState<LandingSupportConfig>(EMPTY_SUPPORT_CONFIG);

  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isRatesLoading, setIsRatesLoading] = React.useState<boolean>(true);
  const [isSettingsLoading, setIsSettingsLoading] =
    React.useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  const [nowMs, setNowMs] = React.useState<number>(() => Date.now());

  const refresh = React.useCallback(() => {
    setIsRefreshing(true);
    void fetchLiveMarketsApi()
      .then((res) => {
        setMarkets(res.markets);
        setHolidays(res.holidays);
        setResultsMap(res.resultsMap);
        setNowMs(res.fetchedAt || Date.now());
        setError(null);
      })
      .catch((err: unknown) => {
        setError(sanitizeClientErrorMessage(err));
      })
      .finally(() => {
        setIsLoading(false);
        setIsRefreshing(false);
      });
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadMarkets = (signal?: AbortSignal) => {
      void fetchLiveMarketsApi(signal)
        .then((res) => {
          if (!active) return;
          setMarkets(res.markets);
          setHolidays(res.holidays);
          setResultsMap(res.resultsMap);
          setNowMs(res.fetchedAt || Date.now());
          setError(null);
        })
        .catch((err: unknown) => {
          if (
            !active ||
            (err instanceof DOMException && err.name === "AbortError")
          ) {
            return;
          }
          setError(sanitizeClientErrorMessage(err));
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    };

    loadMarkets(controller.signal);

    void fetchDefaultGameRatesApi(controller.signal)
      .then((res) => {
        if (active) setRates(res.rates);
      })
      .catch(() => {
        // Ignore rate fetch error after abort or network glitch
      })
      .finally(() => {
        if (active) setIsRatesLoading(false);
      });

    void fetchPublicSettingsApi(controller.signal)
      .then((res) => {
        if (active) setSupport(res.support);
      })
      .catch(() => {
        // Ignore settings fetch error after abort or network glitch
      })
      .finally(() => {
        if (active) setIsSettingsLoading(false);
      });

    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadMarkets();
      }
    }, MARKETS_REFRESH_INTERVAL_MS);

    const clockTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setNowMs(Date.now());
      }
    }, CLOCK_TICK_MS);

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(pollTimer);
      window.clearInterval(clockTimer);
    };
  }, []);

  const sortedMarkets = React.useMemo(() => {
    const list = [...markets];
    list.sort((a, b) => {
      const diff = toSec(a.openingTime) - toSec(b.openingTime);
      return diff !== 0
        ? diff
        : a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });
    return list;
  }, [markets]);

  const whatsappLink = React.useMemo(
    () => getEffectiveWhatsappLink(support),
    [support],
  );
  const telegramLink = React.useMemo(
    () => formatUrl(support.telegramLink),
    [support.telegramLink],
  );
  const instagramLink = React.useMemo(
    () => formatUrl(support.instagramLink),
    [support.instagramLink],
  );
  const youtubeLink = React.useMemo(
    () => formatUrl(support.youtubeLink),
    [support.youtubeLink],
  );

  const hasWhatsapp = Boolean(whatsappLink || support.whatsappNumber.trim());
  const hasTelegram = Boolean(telegramLink);
  const hasInstagram = Boolean(instagramLink);
  const hasYoutube = Boolean(youtubeLink);
  const hasPhone = Boolean(support.supportPhone.trim());
  const hasEmail = Boolean(support.supportEmail.trim());
  const hasWorkingHours = Boolean(support.supportWorkingHours.trim());
  const hasAnySupport =
    hasWhatsapp ||
    hasTelegram ||
    hasInstagram ||
    hasYoutube ||
    hasPhone ||
    hasEmail;

  const now = React.useMemo(() => new Date(nowMs), [nowMs]);

  const value = React.useMemo<LandingDataContextValue>(
    () => ({
      markets: sortedMarkets,
      holidays,
      rates,
      resultsMap,
      support,
      now,
      whatsappLink,
      telegramLink,
      instagramLink,
      youtubeLink,
      hasWhatsapp,
      hasTelegram,
      hasInstagram,
      hasYoutube,
      hasPhone,
      hasEmail,
      hasWorkingHours,
      hasAnySupport,
      isLoading,
      isRatesLoading,
      isSettingsLoading,
      isRefreshing,
      error,
      refresh,
    }),
    [
      sortedMarkets,
      holidays,
      rates,
      resultsMap,
      support,
      now,
      whatsappLink,
      telegramLink,
      instagramLink,
      youtubeLink,
      hasWhatsapp,
      hasTelegram,
      hasInstagram,
      hasYoutube,
      hasPhone,
      hasEmail,
      hasWorkingHours,
      hasAnySupport,
      isLoading,
      isRatesLoading,
      isSettingsLoading,
      isRefreshing,
      error,
      refresh,
    ],
  );

  return (
    <LandingDataContext.Provider value={value}>
      {children}
    </LandingDataContext.Provider>
  );
}

export function useLandingData(): LandingDataContextValue {
  const ctx = React.useContext(LandingDataContext);
  if (!ctx) {
    throw new Error("useLandingData must be used inside LandingDataProvider");
  }
  return ctx;
}
