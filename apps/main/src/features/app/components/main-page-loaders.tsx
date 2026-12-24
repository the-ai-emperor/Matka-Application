"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@repo/auth/stores/auth-store";
import type { BonusItem } from "@repo/bonuses/types";
import { siteConfig } from "@repo/config";
import type {
  ListBetsResult,
  Market,
  MarketResult,
  UserMarketsData,
} from "@repo/markets/types";
import type {
  UserReferralSummary,
  UserReferralsPageData,
} from "@repo/referrals/types";
import type {
  ListTransactionsResult,
  Transaction,
  UserFundsInitialData,
  UserFundsSettings,
} from "@repo/transactions/types";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { UserBidsView } from "@/features/bids/components/user-bids-view";
import { WinningHistoryView } from "@/features/bids/components/winning-history-view";
import { UserBonusesView } from "@/features/bonuses/components/user-bonuses-view";
import { FundsTransactionsLedger } from "@/features/funds/components/funds-transactions-ledger";
import { FundsView } from "@/features/funds/components/funds-view";
import { ChartsView } from "@/features/market/components/charts-view";
import { HomeMarketsFeed } from "@/features/market/components/home-markets-feed";
import { MarketView } from "@/features/market/components/market-view";
import { GameRatesView } from "@/features/more/components/game-rates-view";
import {
  SupportView,
  type SupportConfig,
} from "@/features/more/components/support-view";
import { PaymentPageView } from "@/features/payments/components/payment-page-view";
import { ProfileView } from "@/features/profile/components/profile-view";
import { UserReferralsView } from "@/features/referrals/components/user-referrals-view";
import { apiRequest } from "@/lib/api-client";
import type { AppBettingSettingsDto } from "./main-app-shell-loader";

function PageSkeleton() {
  return (
    <div className="space-y-3 p-1">
      <Skeleton className="h-20 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
    </div>
  );
}

/**
 * Runs an abort-safe async loader for Strict Mode and route transitions.
 * Never commits state or fallback errors from an aborted request.
 */
function useAbortSafeLoad<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  deps: React.DependencyList,
  fallback?: T,
  enabled = true,
): { data: T | undefined; ready: boolean } {
  const depKey = JSON.stringify(deps);
  const [state, setState] = React.useState<{
    key: string;
    data: T | undefined;
    ready: boolean;
  }>({ key: "", data: undefined, ready: false });

  React.useEffect(() => {
    if (!enabled) return;
    let active = true;
    const controller = new AbortController();

    void loader(controller.signal)
      .then((data) => {
        if (!active || controller.signal.aborted) return;
        setState({ key: depKey, data, ready: true });
      })
      .catch((err) => {
        if (
          !active ||
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setState({ key: depKey, data: fallback, ready: true });
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey, enabled]);

  if (!enabled) {
    return { data: fallback, ready: true };
  }
  if (state.key !== depKey) {
    return { data: undefined, ready: false };
  }
  return { data: state.data, ready: state.ready };
}

interface HomePayload {
  marketsData: UserMarketsData;
  settings: AppBettingSettingsDto;
  fundsSettings: UserFundsSettings;
  referralCode: string | null;
  activeBonuses: BonusItem[];
}

export function ClientHomePage() {
  const userId = useAuthStore((s) => s.user?.id);
  const { data } = useAbortSafeLoad(
    (signal) =>
      apiRequest<HomePayload>("/api/v1/app/home", {
        auth: Boolean(userId),
        signal,
      }),
    [userId],
  );

  if (!data) return <PageSkeleton />;

  return (
    <HomeMarketsFeed
      initialData={data.marketsData}
      maintenanceMode={data.settings.maintenanceMode}
      livePlayersCount={data.settings.liveOnlinePlayersCount}
      livePlayersVariance={data.settings.liveOnlinePlayersVariance}
      liveUsersPrediction={data.settings.liveUsersPrediction ?? undefined}
      fundsSettings={data.fundsSettings}
      lowBalanceThreshold={data.settings.lowBalanceThresholdRupees}
      referralCode={data.referralCode}
      siteUrl={siteConfig.url}
      activeBonuses={data.activeBonuses}
    />
  );
}

export function ClientMarketPage() {
  const searchParams = useSearchParams();
  const userId = useAuthStore((s) => s.user?.id);
  const marketId = searchParams.get("id")?.trim() || "";
  const game = searchParams.get("game")?.trim() || undefined;
  const { data } = useAbortSafeLoad(
    async (signal) => {
      const [marketsData, settings] = await Promise.all([
        apiRequest<UserMarketsData>("/api/v1/markets", { signal }),
        apiRequest<AppBettingSettingsDto>("/api/v1/app/settings", {
          auth: Boolean(userId),
          signal,
        }),
      ]);
      return { marketsData, settings };
    },
    [userId],
    undefined,
    Boolean(marketId),
  );

  if (!marketId) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Select a market from the home page to play.
      </div>
    );
  }

  if (!data) return <PageSkeleton />;

  return (
    <MarketView
      initialData={data.marketsData}
      selectedMarketId={marketId}
      selectedGame={game}
      maintenanceMode={data.settings.maintenanceMode}
      defaultBidRupees={data.settings.defaultBidRupees}
      minBidRupees={data.settings.minBidRupees}
    />
  );
}

export function ClientBidsPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data, ready } = useAbortSafeLoad<ListBetsResult | null>(
    (signal) =>
      apiRequest<ListBetsResult>("/api/v1/bets/list", {
        method: "POST",
        body: { sortBy: "updated_at", sortOrder: "desc", page: 1, limit: 30 },
        auth: true,
        signal,
      }),
    [isAuthenticated],
    null,
    isAuthenticated,
  );

  if (!ready) return <PageSkeleton />;
  return <UserBidsView initialData={data ?? null} />;
}

export function ClientWinningHistoryPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data, ready } = useAbortSafeLoad<ListBetsResult | null>(
    (signal) =>
      apiRequest<ListBetsResult>("/api/v1/bets/list", {
        method: "POST",
        body: {
          winStatus: "win",
          sortBy: "updated_at",
          sortOrder: "desc",
          page: 1,
          limit: 30,
        },
        auth: true,
        signal,
      }),
    [isAuthenticated],
    null,
    isAuthenticated,
  );

  if (!ready) return <PageSkeleton />;
  return <WinningHistoryView initialData={data ?? null} />;
}

export function ClientBonusesPage() {
  const { data } = useAbortSafeLoad<BonusItem[]>(
    (signal) => apiRequest<BonusItem[]>("/api/v1/bonuses", { signal }),
    [],
    [],
  );

  if (!data) return <PageSkeleton />;
  return <UserBonusesView bonuses={data} />;
}

interface ChartsApiResponse {
  markets: Market[];
  selectedMarketId: string | null;
  results: MarketResult[];
}

export function ClientChartsPage() {
  const id = useSearchParams().get("id")?.trim() || undefined;
  const { data } = useAbortSafeLoad<ChartsApiResponse>(
    (signal) => {
      const query = id ? `?id=${encodeURIComponent(id)}` : "";
      return apiRequest<ChartsApiResponse>(`/api/v1/charts${query}`, {
        signal,
      });
    },
    [id],
  );

  if (!data) return <PageSkeleton />;

  return (
    <ChartsView
      markets={data.markets}
      selectedMarketId={id}
      selectedMarketResults={data.results}
    />
  );
}

export function ClientFundsPage() {
  const depositSuccess = useSearchParams().get("deposit") === "success";
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data } = useAbortSafeLoad<UserFundsInitialData>(
    (signal) =>
      apiRequest<UserFundsInitialData>("/api/v1/funds/initial", {
        auth: true,
        signal,
      }),
    [isAuthenticated],
    undefined,
    isAuthenticated,
  );

  if (!data) return <PageSkeleton />;
  return (
    <FundsView
      initialData={data}
      depositSuccess={depositSuccess}
    />
  );
}

export function ClientFundsTransactionsPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data } = useAbortSafeLoad<ListTransactionsResult>(
    (signal) =>
      apiRequest<ListTransactionsResult>("/api/v1/funds/transactions/list", {
        method: "POST",
        body: { page: 1, limit: 30 },
        auth: true,
        signal,
      }),
    [isAuthenticated],
    undefined,
    isAuthenticated,
  );

  if (!data) return <PageSkeleton />;

  return (
    <div className="space-y-3.5">
      <div className="min-w-0">
        <h1 className="truncate text-base font-bold text-foreground">
          Transaction History
        </h1>
        <p className="truncate text-xs text-muted-foreground">
          Filter and inspect your deposit, withdrawal, and betting transactions.
        </p>
      </div>

      <FundsTransactionsLedger initialData={data} />
    </div>
  );
}

export function ClientPaymentsPage() {
  const searchParams = useSearchParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const transactionId = searchParams.get("id")?.trim() || null;
  const parsedAmount = Number(searchParams.get("amount"));
  const amountParam =
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : null;
  const { data, ready } = useAbortSafeLoad<Transaction | null>(
    (signal) =>
      apiRequest<Transaction>(
        `/api/v1/payments/${encodeURIComponent(transactionId!)}`,
        { auth: true, signal },
      ),
    [isAuthenticated, transactionId],
    null,
    Boolean(isAuthenticated && transactionId),
  );

  if (!ready) return <PageSkeleton />;

  return (
    <PaymentPageView
      transactionId={transactionId}
      initialTransaction={data ?? null}
      amountParam={amountParam}
    />
  );
}

export function ClientGameRatesPage() {
  const { data } = useAbortSafeLoad<UserMarketsData>(
    (signal) => apiRequest<UserMarketsData>("/api/v1/markets", { signal }),
    [],
  );

  if (!data) return <PageSkeleton />;

  return (
    <GameRatesView
      markets={data.markets}
      rates={data.rates}
    />
  );
}

export function ClientSupportPage() {
  const { data } = useAbortSafeLoad<SupportConfig>(
    (signal) => apiRequest<SupportConfig>("/api/v1/app/support", { signal }),
    [],
    {},
  );

  if (!data) return <PageSkeleton />;
  return <SupportView config={data} />;
}

export function ClientProfilePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data } = useAbortSafeLoad<UserReferralSummary | null>(
    (signal) =>
      apiRequest<UserReferralSummary>("/api/v1/profile/referral-summary", {
        auth: true,
        signal,
      }),
    [isAuthenticated],
    null,
    isAuthenticated,
  );

  return (
    <ProfileView
      initialReferralSummary={data ?? null}
      siteUrl={siteConfig.url}
    />
  );
}

export function ClientReferralsPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data, ready } = useAbortSafeLoad<UserReferralsPageData | null>(
    (signal) =>
      apiRequest<UserReferralsPageData>("/api/v1/referrals", {
        auth: true,
        signal,
      }),
    [isAuthenticated],
    null,
    isAuthenticated,
  );

  if (!ready) return <PageSkeleton />;
  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Please sign in to access your referral program and invite friends.
      </div>
    );
  }

  return (
    <UserReferralsView
      data={data}
      siteUrl={siteConfig.url}
    />
  );
}
