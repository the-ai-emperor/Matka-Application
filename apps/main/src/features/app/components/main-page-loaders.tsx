"use client";

import * as React from "react";
import dynamic from "next/dynamic";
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
import { Button } from "@repo/ui/components/ui/button";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import type { SupportConfig } from "@/features/more/components/support-view";
import { apiRequest, getCachedMainApiResponse } from "@/lib/api-client";
import type { AppBettingSettingsDto } from "./main-app-shell-loader";

const UserBidsView = dynamic(
  () =>
    import("@/features/bids/components/user-bids-view").then(
      (mod) => mod.UserBidsView,
    ),
  { ssr: false },
);
const WinningHistoryView = dynamic(
  () =>
    import("@/features/bids/components/winning-history-view").then(
      (mod) => mod.WinningHistoryView,
    ),
  { ssr: false },
);
const UserBonusesView = dynamic(
  () =>
    import("@/features/bonuses/components/user-bonuses-view").then(
      (mod) => mod.UserBonusesView,
    ),
  { ssr: false },
);
const FundsTransactionsLedger = dynamic(
  () =>
    import("@/features/funds/components/funds-transactions-ledger").then(
      (mod) => mod.FundsTransactionsLedger,
    ),
  { ssr: false },
);
const FundsView = dynamic(
  () =>
    import("@/features/funds/components/funds-view").then(
      (mod) => mod.FundsView,
    ),
  { ssr: false },
);
const ChartsView = dynamic(
  () =>
    import("@/features/market/components/charts-view").then(
      (mod) => mod.ChartsView,
    ),
  { ssr: false },
);
const HomeMarketsFeed = dynamic(
  () =>
    import("@/features/market/components/home-markets-feed").then(
      (mod) => mod.HomeMarketsFeed,
    ),
  { ssr: false },
);
const MarketView = dynamic(
  () =>
    import("@/features/market/components/market-view").then(
      (mod) => mod.MarketView,
    ),
  { ssr: false },
);
const GameRatesView = dynamic(
  () =>
    import("@/features/more/components/game-rates-view").then(
      (mod) => mod.GameRatesView,
    ),
  { ssr: false },
);
const SupportView = dynamic(
  () =>
    import("@/features/more/components/support-view").then(
      (mod) => mod.SupportView,
    ),
  { ssr: false },
);
const PaymentPageView = dynamic(
  () =>
    import("@/features/payments/components/payment-page-view").then(
      (mod) => mod.PaymentPageView,
    ),
  { ssr: false },
);
const ProfileView = dynamic(
  () =>
    import("@/features/profile/components/profile-view").then(
      (mod) => mod.ProfileView,
    ),
  { ssr: false },
);
const UserReferralsView = dynamic(
  () =>
    import("@/features/referrals/components/user-referrals-view").then(
      (mod) => mod.UserReferralsView,
    ),
  { ssr: false },
);

function PageSkeleton() {
  return (
    <div className="space-y-3 p-1">
      <Skeleton className="h-20 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
    </div>
  );
}

function LoadErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
      <p className="text-xs font-medium text-destructive">{message}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="h-8 text-xs"
      >
        Retry
      </Button>
    </div>
  );
}

/**
 * Runs an abort-safe async loader with optional synchronous cache seeding
 * and explicit error/retry state so failed requests never spin forever.
 */
function useAbortSafeLoad<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  deps: React.DependencyList,
  fallback?: T,
  enabled = true,
  initialCached?: T,
): {
  data: T | undefined;
  ready: boolean;
  error: string | null;
  retry: () => void;
} {
  const depKey = JSON.stringify(deps);
  const [attempt, setAttempt] = React.useState(0);
  const [state, setState] = React.useState<{
    key: string;
    data: T | undefined;
    ready: boolean;
    error: string | null;
  }>(() =>
    initialCached !== undefined
      ? { key: depKey, data: initialCached, ready: true, error: null }
      : { key: "", data: undefined, ready: false, error: null },
  );

  React.useEffect(() => {
    if (!enabled) return;
    let active = true;
    const controller = new AbortController();

    void loader(controller.signal)
      .then((data) => {
        if (!active || controller.signal.aborted) return;
        setState({ key: depKey, data, ready: true, error: null });
      })
      .catch((err) => {
        if (
          !active ||
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Failed to load data.";
        setState({
          key: depKey,
          data: fallback,
          ready: true,
          error: fallback === undefined ? message : null,
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey, enabled, attempt]);

  const retry = React.useCallback(() => setAttempt((n) => n + 1), []);

  if (!enabled) {
    return { data: fallback, ready: true, error: null, retry };
  }
  if (state.key !== depKey) {
    if (initialCached !== undefined) {
      return { data: initialCached, ready: true, error: null, retry };
    }
    return { data: undefined, ready: false, error: null, retry };
  }
  return { data: state.data, ready: state.ready, error: state.error, retry };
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
  const cached = getCachedMainApiResponse<HomePayload>("/api/v1/app/home", {
    auth: Boolean(userId),
  });
  const { data, error, retry } = useAbortSafeLoad(
    (signal) =>
      apiRequest<HomePayload>("/api/v1/app/home", {
        auth: Boolean(userId),
        signal,
      }),
    [userId],
    undefined,
    true,
    cached,
  );

  if (error) {
    return (
      <LoadErrorState
        message={error}
        onRetry={retry}
      />
    );
  }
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
  const cachedMarkets =
    getCachedMainApiResponse<UserMarketsData>("/api/v1/markets");
  const cachedSettings = getCachedMainApiResponse<AppBettingSettingsDto>(
    "/api/v1/app/settings",
    { auth: Boolean(userId) },
  );
  const cached =
    cachedMarkets && cachedSettings
      ? { marketsData: cachedMarkets, settings: cachedSettings }
      : undefined;

  const { data, error, retry } = useAbortSafeLoad(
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
    cached,
  );

  if (!marketId) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Select a market from the home page to play.
      </div>
    );
  }

  if (error) {
    return (
      <LoadErrorState
        message={error}
        onRetry={retry}
      />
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
  const cached = getCachedMainApiResponse<BonusItem[]>("/api/v1/bonuses");
  const { data } = useAbortSafeLoad<BonusItem[]>(
    (signal) => apiRequest<BonusItem[]>("/api/v1/bonuses", { signal }),
    [],
    [],
    true,
    cached,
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
  const path = id
    ? `/api/v1/charts?id=${encodeURIComponent(id)}`
    : "/api/v1/charts";
  const cached = getCachedMainApiResponse<ChartsApiResponse>(path);
  const { data, error, retry } = useAbortSafeLoad<ChartsApiResponse>(
    (signal) => apiRequest<ChartsApiResponse>(path, { signal }),
    [id],
    undefined,
    true,
    cached,
  );

  if (error) {
    return (
      <LoadErrorState
        message={error}
        onRetry={retry}
      />
    );
  }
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
  const cached = isAuthenticated
    ? getCachedMainApiResponse<UserFundsInitialData>("/api/v1/funds/initial", {
        auth: true,
      })
    : undefined;
  const { data, error, retry } = useAbortSafeLoad<UserFundsInitialData>(
    (signal) =>
      apiRequest<UserFundsInitialData>("/api/v1/funds/initial", {
        auth: true,
        signal,
      }),
    [isAuthenticated],
    undefined,
    isAuthenticated,
    cached,
  );

  if (error) {
    return (
      <LoadErrorState
        message={error}
        onRetry={retry}
      />
    );
  }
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
  const { data, error, retry } = useAbortSafeLoad<ListTransactionsResult>(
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

      {error ? (
        <LoadErrorState
          message={error}
          onRetry={retry}
        />
      ) : !data ? (
        <PageSkeleton />
      ) : (
        <FundsTransactionsLedger initialData={data} />
      )}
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
  const cached = getCachedMainApiResponse<UserMarketsData>("/api/v1/markets");
  const { data, error, retry } = useAbortSafeLoad<UserMarketsData>(
    (signal) => apiRequest<UserMarketsData>("/api/v1/markets", { signal }),
    [],
    undefined,
    true,
    cached,
  );

  if (error) {
    return (
      <LoadErrorState
        message={error}
        onRetry={retry}
      />
    );
  }
  if (!data) return <PageSkeleton />;

  return (
    <GameRatesView
      markets={data.markets}
      rates={data.rates}
    />
  );
}

export function ClientSupportPage() {
  const cached = getCachedMainApiResponse<SupportConfig>("/api/v1/app/support");
  const { data } = useAbortSafeLoad<SupportConfig>(
    (signal) => apiRequest<SupportConfig>("/api/v1/app/support", { signal }),
    [],
    {},
    true,
    cached,
  );

  if (!data) return <PageSkeleton />;
  return <SupportView config={data} />;
}

export function ClientProfilePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const cached = isAuthenticated
    ? getCachedMainApiResponse<UserReferralSummary>(
        "/api/v1/profile/referral-summary",
        { auth: true },
      )
    : undefined;
  const { data } = useAbortSafeLoad<UserReferralSummary | null>(
    (signal) =>
      apiRequest<UserReferralSummary>("/api/v1/profile/referral-summary", {
        auth: true,
        signal,
      }),
    [isAuthenticated],
    null,
    isAuthenticated,
    cached,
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
  const cached = isAuthenticated
    ? getCachedMainApiResponse<UserReferralsPageData>("/api/v1/referrals", {
        auth: true,
      })
    : undefined;
  const { data, ready } = useAbortSafeLoad<UserReferralsPageData | null>(
    (signal) =>
      apiRequest<UserReferralsPageData>("/api/v1/referrals", {
        auth: true,
        signal,
      }),
    [isAuthenticated],
    null,
    isAuthenticated,
    cached,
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
