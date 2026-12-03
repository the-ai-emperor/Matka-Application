"use client";

import * as React from "react";
import { IconReceipt2, IconRefresh } from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type {
  AdminBidsOverviewData,
  BetSession,
  GameType,
  ListBetsResult,
  Market,
  MarketBetWithDetails,
  WinningStatus,
} from "@repo/markets/types";
import { DataTablePagination } from "@repo/ui/components/data-table";
import { Button } from "@repo/ui/components/ui/button";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";
import {
  DateRangePicker,
  getTodayDateRange,
  type DateRange,
} from "@/features/transactions/components/date-range-picker";
import {
  getAdminBidsOverviewAction,
  listAdminBetsAction,
} from "../actions/admin-bids.actions";
import { AdminBidsFilterBar } from "./admin-bids-filter-bar";
import { AdminBidsGameTurnover } from "./admin-bids-game-turnover";
import { AdminBidsHeader } from "./admin-bids-header";
import { AdminBidsTable } from "./admin-bids-table";
import { DeleteBetModal } from "./delete-bet-modal";
import { EditBetModal } from "./edit-bet-modal";

export interface AdminBidsViewProps {
  initialList: ListBetsResult | null;
  initialOverview: AdminBidsOverviewData | null;
  markets: Market[];
}

export function AdminBidsView({
  initialList,
  initialOverview,
  markets,
}: AdminBidsViewProps) {
  const [activeTab, setActiveTab] = React.useState<"overview" | "list">("list");
  const [dateRange, setDateRange] =
    React.useState<DateRange>(getTodayDateRange);

  const [bets, setBets] = React.useState<MarketBetWithDetails[]>(
    initialList?.bets ?? [],
  );
  const [total, setTotal] = React.useState<number>(initialList?.total ?? 0);
  const [listError, setListError] = React.useState<string | null>(null);

  const [overview, setOverview] = React.useState<AdminBidsOverviewData | null>(
    initialOverview,
  );

  const [search, setSearch] = React.useState("");
  const [marketId, setMarketId] = React.useState("all");
  const [gameType, setGameType] = React.useState<GameType | "all">("all");
  const [session, setSession] = React.useState<BetSession | "all">("all");
  const [winStatus, setWinStatus] = React.useState<WinningStatus | "all">(
    "all",
  );
  const [sortBy, setSortBy] = React.useState<"created_at" | "amount">(
    "created_at",
  );
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("desc");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);

  const [editBet, setEditBet] = React.useState<MarketBetWithDetails | null>(
    null,
  );
  const [deleteBet, setDeleteBet] = React.useState<MarketBetWithDetails | null>(
    null,
  );

  const { executeAsync: executeList, isExecuting: isListLoading } =
    useAction(listAdminBetsAction);
  const { executeAsync: executeOverview, isExecuting: isOverviewLoading } =
    useAction(getAdminBidsOverviewAction);

  const fetchList = React.useCallback(async () => {
    setListError(null);
    const res = await executeList({
      search: search.trim() || undefined,
      marketId,
      gameType,
      session,
      winStatus,
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
      page,
      limit,
      sortBy,
      sortOrder,
    });
    if (res?.serverError?.message) {
      setListError(res.serverError.message);
      return;
    }
    if (res?.data) {
      setBets(res.data.bets);
      setTotal(res.data.total);
    }
  }, [
    executeList,
    search,
    marketId,
    gameType,
    session,
    winStatus,
    dateRange.from,
    dateRange.to,
    page,
    limit,
    sortBy,
    sortOrder,
  ]);

  const fetchOverview = React.useCallback(async () => {
    const res = await executeOverview({
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
    });
    if (res?.data) {
      setOverview(res.data);
    }
  }, [executeOverview, dateRange.from, dateRange.to]);

  const listQueryKey = JSON.stringify({
    search: search.trim(),
    marketId,
    gameType,
    session,
    winStatus,
    from: dateRange.from ?? null,
    to: dateRange.to ?? null,
    page,
    limit,
    sortBy,
    sortOrder,
  });
  const lastListKeyRef = React.useRef<string | null>(
    initialList ? listQueryKey : null,
  );

  React.useEffect(() => {
    if (lastListKeyRef.current === listQueryKey) return;
    lastListKeyRef.current = listQueryKey;
    void fetchList();
  }, [listQueryKey, fetchList]);

  const overviewQueryKey = JSON.stringify({
    from: dateRange.from ?? null,
    to: dateRange.to ?? null,
  });
  const lastOverviewKeyRef = React.useRef<string | null>(
    initialOverview ? overviewQueryKey : null,
  );

  React.useEffect(() => {
    if (lastOverviewKeyRef.current === overviewQueryKey) return;
    lastOverviewKeyRef.current = overviewQueryKey;
    void fetchOverview();
  }, [overviewQueryKey, fetchOverview]);

  const marketOptions = React.useMemo(
    () => [
      { value: "all", label: "All Markets" },
      ...markets.map((m) => ({ value: m.id, label: m.name })),
    ],
    [markets],
  );

  const handleReset = () => {
    setSearch("");
    setMarketId("all");
    setGameType("all");
    setSession("all");
    setWinStatus("all");
    setSortBy("created_at");
    setSortOrder("desc");
    setDateRange(getTodayDateRange());
    setPage(1);
  };

  const handleSortChange = React.useCallback(
    (sb: string, sd: "asc" | "desc") => {
      const allowed = sb === "amount" ? "amount" : "created_at";
      setSortBy(allowed);
      setSortOrder(sd);
      setPage(1);
    },
    [],
  );

  const isCurrentTabRefreshing =
    activeTab === "overview" ? isOverviewLoading : isListLoading;

  const handleRefresh = () => {
    if (activeTab === "overview") {
      void fetchOverview();
    } else {
      void fetchList();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border/60 bg-muted/70 p-1">
            <Button
              type="button"
              variant={activeTab === "overview" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("overview")}
              className={cn(
                "h-8 cursor-pointer rounded-md border px-3.5 text-xs font-semibold transition-all select-none",
                activeTab === "overview"
                  ? "border-primary bg-primary font-bold text-primary-foreground shadow-xs hover:bg-primary/90"
                  : "border-border/60 bg-transparent text-muted-foreground hover:border-border hover:bg-background/50 hover:text-foreground",
              )}
            >
              Overview
            </Button>
            <Button
              type="button"
              variant={activeTab === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("list")}
              className={cn(
                "h-8 cursor-pointer rounded-md border px-3.5 text-xs font-semibold transition-all select-none",
                activeTab === "list"
                  ? "border-primary bg-primary font-bold text-primary-foreground shadow-xs hover:bg-primary/90"
                  : "border-border/60 bg-transparent text-muted-foreground hover:border-border hover:bg-background/50 hover:text-foreground",
              )}
            >
              Bids
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          <DateRangePicker
            value={dateRange}
            onChange={(r) => {
              setDateRange(r);
              setPage(1);
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isCurrentTabRefreshing}
            className="h-8 shrink-0 cursor-pointer gap-1.5 border border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
            title={
              activeTab === "overview" ? "Refresh Overview" : "Refresh Bids"
            }
          >
            <IconRefresh
              className={cn(
                "size-3.5",
                isCurrentTabRefreshing && "animate-spin text-primary",
              )}
            />
            <span className="hidden sm:inline">
              {isCurrentTabRefreshing ? "Refreshing..." : "Refresh"}
            </span>
          </Button>
        </div>
      </div>

      {activeTab === "overview" ? (
        <div className="space-y-4">
          <AdminBidsHeader stats={overview?.stats} />
          <AdminBidsGameTurnover
            items={overview?.turnover ?? []}
            isLoading={isOverviewLoading}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <AdminBidsFilterBar
            search={search}
            onSearchChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            marketId={marketId}
            onMarketChange={(v) => {
              setMarketId(v);
              setPage(1);
            }}
            marketOptions={marketOptions}
            gameType={gameType}
            onGameTypeChange={(v) => {
              setGameType(v);
              setPage(1);
            }}
            session={session}
            onSessionChange={(v) => {
              setSession(v);
              setPage(1);
            }}
            winStatus={winStatus}
            onWinStatusChange={(v) => {
              setWinStatus(v);
              setPage(1);
            }}
            onReset={handleReset}
          />

          {isListLoading && bets.length === 0 ? (
            <div className="space-y-3 rounded-xl border border-border/70 bg-card p-4">
              <Skeleton className="h-5 w-40 rounded" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between border-b border-border/30 py-2 last:border-0"
                >
                  <Skeleton className="h-4 w-32 rounded" />
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-4 w-16 rounded" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : listError ? (
            <div className="rounded-xl bg-destructive/10 p-6 text-center text-xs text-destructive">
              {listError}
            </div>
          ) : bets.length === 0 ? (
            <div className="space-y-2 rounded-xl border border-border/70 bg-card p-12 text-center">
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <IconReceipt2 className="size-5" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                No Bets Found
              </p>
              <p className="mx-auto max-w-sm text-xs text-muted-foreground">
                No bets match your current filter parameters or date selection.
              </p>
            </div>
          ) : (
            <AdminBidsTable
              bets={bets}
              isLoading={isListLoading}
              sortBy={sortBy}
              sortDirection={sortOrder}
              onSortChange={handleSortChange}
              onEdit={setEditBet}
              onDelete={setDeleteBet}
              page={page}
              limit={limit}
              topPagination={
                <DataTablePagination
                  position="top"
                  currentPage={page}
                  totalItems={total}
                  itemsPerPage={limit}
                  onPageChange={setPage}
                  onItemsPerPageChange={(l) => {
                    setLimit(l);
                    setPage(1);
                  }}
                  showPageSizeSelector
                  itemLabel="bets"
                />
              }
            />
          )}
        </div>
      )}

      <EditBetModal
        bet={editBet}
        isOpen={Boolean(editBet)}
        onClose={() => setEditBet(null)}
        onUpdated={() => {
          void fetchList();
          void fetchOverview();
        }}
      />

      <DeleteBetModal
        bet={deleteBet}
        isOpen={Boolean(deleteBet)}
        onClose={() => setDeleteBet(null)}
        onDeleted={() => {
          void fetchList();
          void fetchOverview();
        }}
      />
    </div>
  );
}

