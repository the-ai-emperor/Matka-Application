"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import type {
  AdminBonusStats,
  BonusClaimItem,
  BonusItem,
} from "@repo/bonuses/types";
import type {
  AdminGameRatesData,
  AdminMarketsData,
  GameRate,
  ListBetsResult,
  Market,
  MarketBetWithDetails,
  MarketDashboardSummary,
  MarketHoliday,
  MarketResult,
  ResultDetailsResponse,
  ResultsListDateSummary,
} from "@repo/markets/types";
import type {
  AdminReferralItem,
  AdminReferralsListResult,
} from "@repo/referrals/types";
import {
  settingCategories,
  type SettingCategory,
} from "@repo/settings/types";
import type {
  AdminPaymentItem,
  AdminPaymentStats,
  ListAdminPaymentsResult,
  ListTransactionsResult,
  Transaction,
  TransactionStats,
} from "@repo/transactions/types";
import { getTodayIstDateString } from "@repo/transactions/utils";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
const AdminBidDetailView = dynamic(
  () =>
    import("@/features/admin/bids/components/admin-bid-detail-view").then(
      (mod) => mod.AdminBidDetailView,
    ),
  { ssr: false },
);
const AdminBidsView = dynamic(
  () =>
    import("@/features/admin/bids/components/admin-bids-view").then(
      (mod) => mod.AdminBidsView,
    ),
  { ssr: false },
);
const AdminBonusDetailView = dynamic(
  () =>
    import("@/features/admin/bonuses/components/admin-bonus-detail-view").then(
      (mod) => mod.AdminBonusDetailView,
    ),
  { ssr: false },
);
const AdminBonusesView = dynamic(
  () =>
    import("@/features/admin/bonuses/components/admin-bonuses-view").then(
      (mod) => mod.AdminBonusesView,
    ),
  { ssr: false },
);
const DeclareResultPageContent = dynamic(
  () =>
    import("@/features/admin/declare-result/components/declare-result-page-content").then(
      (mod) => mod.DeclareResultPageContent,
    ),
  { ssr: false },
);
const GameRateDetailView = dynamic(
  () =>
    import("@/features/admin/game-rates/components/game-rate-detail-view").then(
      (mod) => mod.GameRateDetailView,
    ),
  { ssr: false },
);
const GameRatesView = dynamic(
  () =>
    import("@/features/admin/game-rates/components/game-rates-view").then(
      (mod) => mod.GameRatesView,
    ),
  { ssr: false },
);
const MarketDetailView = dynamic(
  () =>
    import("@/features/admin/markets/components/market-detail-view").then(
      (mod) => mod.MarketDetailView,
    ),
  { ssr: false },
);
const MarketsView = dynamic(
  () =>
    import("@/features/admin/markets/components/markets-view").then(
      (mod) => mod.MarketsView,
    ),
  { ssr: false },
);
const PaymentDetailView = dynamic(
  () =>
    import("@/features/admin/payments/components/payment-detail-view").then(
      (mod) => mod.PaymentDetailView,
    ),
  { ssr: false },
);
const PaymentsMainOverview = dynamic(
  () =>
    import("@/features/admin/payments/components/payments-main-overview").then(
      (mod) => mod.PaymentsMainOverview,
    ),
  { ssr: false },
);
const AdminReferralDetailView = dynamic(
  () =>
    import("@/features/admin/referrals/components/admin-referral-detail-view").then(
      (mod) => mod.AdminReferralDetailView,
    ),
  { ssr: false },
);
const AdminReferralsView = dynamic(
  () =>
    import("@/features/admin/referrals/components/admin-referrals-view").then(
      (mod) => mod.AdminReferralsView,
    ),
  { ssr: false },
);
const ResultDetailsView = dynamic(
  () =>
    import("@/features/admin/results/components/result-details-view").then(
      (mod) => mod.ResultDetailsView,
    ),
  { ssr: false },
);
const ResultsListView = dynamic(
  () =>
    import("@/features/admin/results/components/results-list-view").then(
      (mod) => mod.ResultsListView,
    ),
  { ssr: false },
);
const AdminCategorySettingsView = dynamic(
  () =>
    import("@/features/admin/settings/components/admin-category-settings-view").then(
      (mod) => mod.AdminCategorySettingsView,
    ),
  { ssr: false },
);
const AdminSettingsView = dynamic(
  () =>
    import("@/features/admin/settings/components/admin-settings-view").then(
      (mod) => mod.AdminSettingsView,
    ),
  { ssr: false },
);
const TransactionDetailView = dynamic(
  () =>
    import("@/features/admin/transactions/components/transaction-detail-view").then(
      (mod) => mod.TransactionDetailView,
    ),
  { ssr: false },
);
const TransactionsMainOverview = dynamic(
  () =>
    import("@/features/admin/transactions/components/transactions-main-overview").then(
      (mod) => mod.TransactionsMainOverview,
    ),
  { ssr: false },
);
const UserDetailsView = dynamic(
  () =>
    import("@/features/admin/users/components/user-details-view").then(
      (mod) => mod.UserDetailsView,
    ),
  { ssr: false },
);
import { adminApiRequest } from "@/lib/api-client";

function AdminSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64 rounded-lg" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

function MissingIdMessage({ label }: { label: string }) {
  return (
    <div className="p-8 text-center text-sm text-muted-foreground">
      Missing {label} ID.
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
): { data: T | undefined; ready: boolean; failed: boolean } {
  const depKey = JSON.stringify(deps);
  const [state, setState] = React.useState<{
    key: string;
    data: T | undefined;
    ready: boolean;
    failed: boolean;
  }>({ key: "", data: undefined, ready: false, failed: false });

  React.useEffect(() => {
    if (!enabled) return;
    let active = true;
    const controller = new AbortController();

    void loader(controller.signal)
      .then((data) => {
        if (!active || controller.signal.aborted) return;
        setState({ key: depKey, data, ready: true, failed: false });
      })
      .catch((err) => {
        if (
          !active ||
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setState({ key: depKey, data: fallback, ready: true, failed: true });
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey, enabled]);

  if (!enabled || state.key !== depKey) {
    return { data: undefined, ready: false, failed: false };
  }
  return { data: state.data, ready: state.ready, failed: state.failed };
}

const EMPTY_BONUS_STATS: AdminBonusStats = {
  totalActive: 0,
  totalInactive: 0,
  maxBonusRupees: 0,
  totalClaimedRupees: 0,
  totalClaimsCount: 0,
  topBonuses: [],
};

export function ClientAdminBidsPage() {
  const id = useSearchParams().get("id")?.trim();
  const { data, ready } = useAbortSafeLoad<{
    list: ListBetsResult | null;
    markets: Market[];
  }>(
    async (signal) => {
      const today = getTodayIstDateString();
      const [list, m] = await Promise.all([
        adminApiRequest<ListBetsResult>("/api/v1/admin/bids/list", {
          method: "POST",
          body: {
            dateFrom: today,
            dateTo: today,
            page: 1,
            limit: 25,
            sortBy: "created_at",
            sortOrder: "desc",
          },
          signal,
        }),
        adminApiRequest<{ markets: Market[] }>("/api/v1/markets", {
          auth: false,
          signal,
        }),
      ]);
      return { list, markets: m.markets };
    },
    [id],
    { list: null, markets: [] },
    !id,
  );

  if (id) return <ClientAdminBidDetailById id={id} />;
  if (!ready || !data) return <AdminSkeleton />;
  return (
    <AdminBidsView
      initialList={data.list}
      initialOverview={null}
      markets={data.markets}
    />
  );
}

function ClientAdminBidDetailById({ id }: { id: string }) {
  const { data, ready } = useAbortSafeLoad<MarketBetWithDetails | null>(
    (signal) =>
      adminApiRequest<MarketBetWithDetails>("/api/v1/admin/bids/get", {
        method: "POST",
        body: { id },
        signal,
      }),
    [id],
    null,
  );

  if (!ready) return <AdminSkeleton />;
  return (
    <AdminBidDetailView
      bidId={id}
      initialBet={data ?? null}
    />
  );
}

export function ClientAdminBidDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  if (!id) return <MissingIdMessage label="bid" />;
  return <ClientAdminBidDetailById id={id} />;
}

export function ClientAdminBonusesPage() {
  const id = useSearchParams().get("id")?.trim();
  const { data, ready } = useAbortSafeLoad(
    async (signal) => {
      const [bonuses, stats, m] = await Promise.all([
        adminApiRequest<BonusItem[]>("/api/v1/admin/bonuses/list", {
          method: "POST",
          body: {},
          signal,
        }),
        adminApiRequest<AdminBonusStats>("/api/v1/admin/bonuses/stats", {
          method: "POST",
          body: {},
          signal,
        }),
        adminApiRequest<{ markets: Market[] }>("/api/v1/markets", {
          auth: false,
          signal,
        }),
      ]);
      return { bonuses, stats, markets: m.markets };
    },
    [id],
    { bonuses: [], stats: EMPTY_BONUS_STATS, markets: [] },
    !id,
  );

  if (id) return <ClientAdminBonusDetailById id={id} />;
  if (!ready || !data) return <AdminSkeleton />;
  return (
    <AdminBonusesView
      initialBonuses={data.bonuses}
      initialStats={data.stats}
      markets={data.markets}
    />
  );
}

function ClientAdminBonusDetailById({ id }: { id: string }) {
  const { data, ready, failed } = useAbortSafeLoad(
    async (signal) => {
      const [bonus, claims, m] = await Promise.all([
        adminApiRequest<BonusItem>("/api/v1/admin/bonuses/by-id", {
          method: "POST",
          body: { id },
          signal,
        }),
        adminApiRequest<BonusClaimItem[]>("/api/v1/admin/bonuses/claims/list", {
          method: "POST",
          body: { bonusId: id, limit: 100 },
          signal,
        }),
        adminApiRequest<{ markets: Market[] }>("/api/v1/markets", {
          auth: false,
          signal,
        }),
      ]);
      return { bonus, claims, markets: m.markets };
    },
    [id],
  );

  if (failed) return <MissingIdMessage label="bonus" />;
  if (!ready || !data) return <AdminSkeleton />;
  return (
    <AdminBonusDetailView
      bonusId={id}
      initialBonus={data.bonus}
      initialClaims={data.claims}
      markets={data.markets}
    />
  );
}

export function ClientAdminBonusDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  if (!id) return <MissingIdMessage label="bonus" />;
  return <ClientAdminBonusDetailById id={id} />;
}

export function ClientAdminDeclareResultPage() {
  const dateParam = useSearchParams().get("date")?.trim();
  const initialDate =
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
      ? dateParam
      : getTodayIstDateString();

  const { data, ready } = useAbortSafeLoad(
    async (signal) => {
      const [m, results] = await Promise.all([
        adminApiRequest<{ markets: Market[]; holidays: MarketHoliday[] }>(
          "/api/v1/admin/markets/list",
          { method: "POST", body: {}, signal },
        ),
        adminApiRequest<MarketResult[]>("/api/v1/admin/results/by-date", {
          method: "POST",
          body: { resultDate: initialDate },
          signal,
        }),
      ]);
      return { markets: m.markets, holidays: m.holidays, results };
    },
    [initialDate],
    { markets: [], holidays: [], results: [] },
  );

  if (!ready || !data) return <AdminSkeleton />;
  return (
    <DeclareResultPageContent
      initialMarkets={data.markets}
      initialHolidays={data.holidays}
      initialResults={data.results}
      initialDate={initialDate}
    />
  );
}

export function ClientAdminGameRatesPage() {
  const { data, ready } = useAbortSafeLoad<AdminGameRatesData>(
    (signal) =>
      adminApiRequest<AdminGameRatesData>("/api/v1/admin/game-rates/list", {
        method: "POST",
        body: {},
        signal,
      }),
    [],
    { rates: [], markets: [] },
  );

  if (!ready || !data) return <AdminSkeleton />;
  return <GameRatesView initialData={data} />;
}

export function ClientAdminGameRateDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  const { data, ready } = useAbortSafeLoad<{
    rate: GameRate | null;
    markets: Market[];
  }>(
    async (signal) => {
      const [rate, m] = await Promise.all([
        adminApiRequest<GameRate>("/api/v1/admin/game-rates/get", {
          method: "POST",
          body: { id },
          signal,
        }),
        adminApiRequest<{ markets: Market[] }>("/api/v1/markets", {
          auth: false,
          signal,
        }),
      ]);
      return { rate, markets: m.markets };
    },
    [id],
    { rate: null, markets: [] },
    Boolean(id),
  );

  if (!id) return <MissingIdMessage label="game rate" />;
  if (!ready || !data) return <AdminSkeleton />;
  return (
    <GameRateDetailView
      rateId={id}
      initialRate={data.rate}
      initialMarkets={data.markets}
    />
  );
}

export function ClientAdminMarketsPage() {
  const { data, ready } = useAbortSafeLoad<AdminMarketsData>(
    (signal) =>
      adminApiRequest<AdminMarketsData>("/api/v1/admin/markets/list", {
        method: "POST",
        body: {},
        signal,
      }),
    [],
    { markets: [], holidays: [], resultsMap: {} },
  );

  if (!ready || !data) return <AdminSkeleton />;
  return <MarketsView initialData={data} />;
}

export function ClientAdminMarketDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  const { data, ready, failed } = useAbortSafeLoad<MarketDashboardSummary>(
    (signal) =>
      adminApiRequest<MarketDashboardSummary>(
        "/api/v1/admin/markets/dashboard-summary",
        { method: "POST", body: { marketId: id }, signal },
      ),
    [id],
    undefined,
    Boolean(id),
  );

  if (!id || failed) return <MissingIdMessage label="market" />;
  if (!ready || !data) return <AdminSkeleton />;
  return (
    <MarketDetailView
      marketId={id}
      initialSummary={data}
    />
  );
}

export function ClientAdminPaymentsPage() {
  const id = useSearchParams().get("id")?.trim();
  const { data, ready } = useAbortSafeLoad<{
    list: ListAdminPaymentsResult | null;
    stats: AdminPaymentStats | null;
  }>(
    async (signal) => {
      const today = getTodayIstDateString();
      const [list, stats] = await Promise.all([
        adminApiRequest<ListAdminPaymentsResult>("/api/v1/admin/payments/list", {
          method: "POST",
          body: { dateFrom: today, dateTo: today, page: 1, limit: 25 },
          signal,
        }),
        adminApiRequest<AdminPaymentStats>("/api/v1/admin/payments/stats", {
          method: "POST",
          body: { dateFrom: today, dateTo: today },
          signal,
        }),
      ]);
      return { list, stats };
    },
    [id],
    { list: null, stats: null },
    !id,
  );

  if (id) return <ClientAdminPaymentDetailById id={id} />;
  if (!ready || !data) return <AdminSkeleton />;
  return (
    <PaymentsMainOverview
      initialList={data.list}
      initialStats={data.stats}
    />
  );
}

function ClientAdminPaymentDetailById({ id }: { id: string }) {
  const { data, ready } = useAbortSafeLoad<AdminPaymentItem | null>(
    (signal) =>
      adminApiRequest<AdminPaymentItem>("/api/v1/admin/payments/detail", {
        method: "POST",
        body: { id },
        signal,
      }),
    [id],
    null,
  );

  if (!ready) return <AdminSkeleton />;
  return (
    <PaymentDetailView
      paymentId={id}
      initialData={data ?? null}
    />
  );
}

export function ClientAdminPaymentDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  if (!id) return <MissingIdMessage label="payment" />;
  return <ClientAdminPaymentDetailById id={id} />;
}

export function ClientAdminReferralsPage() {
  const id = useSearchParams().get("id")?.trim();
  const { data: detail, ready: detailReady } =
    useAbortSafeLoad<AdminReferralItem | null>(
      (signal) =>
        adminApiRequest<AdminReferralItem>("/api/v1/admin/referrals/get", {
          method: "POST",
          body: { id },
          signal,
        }),
      [id],
      null,
      Boolean(id),
    );
  const { data: list, ready: listReady } =
    useAbortSafeLoad<AdminReferralsListResult | null>(
      (signal) =>
        adminApiRequest<AdminReferralsListResult>(
          "/api/v1/admin/referrals/list",
          {
            method: "POST",
            body: {
              status: "all",
              sortBy: "created_at",
              sortDirection: "desc",
              page: 1,
              limit: 25,
            },
            signal,
          },
        ),
      [id],
      null,
      !id,
    );

  if (id) {
    if (!detailReady) return <AdminSkeleton />;
    return (
      <AdminReferralDetailView
        referralId={id}
        initialReferral={detail ?? null}
      />
    );
  }
  if (!listReady) return <AdminSkeleton />;
  return <AdminReferralsView initialData={list ?? null} />;
}

export function ClientAdminResultsPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id")?.trim();
  const dateParam = searchParams.get("date")?.trim();
  const initialDate =
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
      ? dateParam
      : getTodayIstDateString();

  const { data, ready } = useAbortSafeLoad(
    async (signal) => {
      const [m, summary] = await Promise.all([
        adminApiRequest<{ markets: Market[] }>("/api/v1/admin/markets/list", {
          method: "POST",
          body: {},
          signal,
        }),
        adminApiRequest<ResultsListDateSummary>(
          "/api/v1/admin/results/list-summary",
          {
            method: "POST",
            body: { resultDate: initialDate },
            signal,
          },
        ),
      ]);
      return { markets: m.markets, summary };
    },
    [id, initialDate],
    undefined,
    !id,
  );

  if (id) return <ClientAdminResultDetailById id={id} />;
  if (!ready || !data) return <AdminSkeleton />;
  return (
    <ResultsListView
      initialMarkets={data.markets}
      initialSummary={data.summary}
      initialDate={initialDate}
    />
  );
}

function ClientAdminResultDetailById({ id }: { id: string }) {
  const { data, ready, failed } = useAbortSafeLoad<ResultDetailsResponse>(
    (signal) =>
      adminApiRequest<ResultDetailsResponse>("/api/v1/admin/results/details", {
        method: "POST",
        body: { resultId: id, filter: "win", page: 1, limit: 25 },
        signal,
      }),
    [id],
  );

  if (failed) return <MissingIdMessage label="result" />;
  if (!ready || !data) return <AdminSkeleton />;
  return <ResultDetailsView initialDetails={data} />;
}

export function ClientAdminResultDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  if (!id) return <MissingIdMessage label="result" />;
  return <ClientAdminResultDetailById id={id} />;
}

export function ClientAdminSettingsPage() {
  return <AdminSettingsView />;
}

export function ClientAdminSettingsCategoryPage() {
  const raw = useSearchParams().get("category")?.trim() ?? "";
  const category = settingCategories.includes(raw as SettingCategory)
    ? (raw as SettingCategory)
    : null;

  if (!category) return <MissingIdMessage label="settings category" />;
  return <AdminCategorySettingsView category={category} />;
}

export function ClientAdminTransactionsPage() {
  const id = useSearchParams().get("id")?.trim();
  const { data: list, ready: listReady } =
    useAbortSafeLoad<ListTransactionsResult | null>(
      (signal) => {
        const today = getTodayIstDateString();
        return adminApiRequest<ListTransactionsResult>(
          "/api/v1/admin/transactions/list",
          {
            method: "POST",
            body: { dateFrom: today, dateTo: today, page: 1, limit: 25 },
            signal,
          },
        );
      },
      [id],
      null,
      !id,
    );
  const { data: stats } = useAbortSafeLoad<TransactionStats | null>(
    (signal) => {
      const today = getTodayIstDateString();
      return adminApiRequest<TransactionStats>(
        "/api/v1/admin/transactions/stats",
        {
          method: "POST",
          body: { dateFrom: today, dateTo: today },
          signal,
        },
      );
    },
    [id],
    null,
    !id,
  );

  if (id) return <ClientAdminTransactionDetailById id={id} />;
  if (!listReady) return <AdminSkeleton />;
  return (
    <TransactionsMainOverview
      initialList={list ?? null}
      initialStats={stats ?? null}
    />
  );
}

function ClientAdminTransactionDetailById({ id }: { id: string }) {
  const { data, ready } = useAbortSafeLoad<Transaction | null>(
    (signal) =>
      adminApiRequest<Transaction>("/api/v1/admin/transactions/detail", {
        method: "POST",
        body: { id },
        signal,
      }),
    [id],
    null,
  );

  if (!ready) return <AdminSkeleton />;
  return (
    <TransactionDetailView
      transactionId={id}
      initialData={data ?? null}
    />
  );
}

export function ClientAdminTransactionDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  if (!id) return <MissingIdMessage label="transaction" />;
  return <ClientAdminTransactionDetailById id={id} />;
}

export function ClientAdminUserDetailPage() {
  const id = useSearchParams().get("id")?.trim();
  if (!id) return <MissingIdMessage label="user" />;
  return <UserDetailsView userId={id} />;
}
