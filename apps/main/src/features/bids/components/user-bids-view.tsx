"use client";

import * as React from "react";
import { IconHistory } from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type {
  GameType,
  ListBetsResult,
  MarketBetWithDetails,
  WinningStatus,
} from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import { listUserBetsAction } from "@/features/market/actions/market-bets.actions";
import type { DateRange } from "@/features/transactions/components/date-range-picker";
import { UserBidCard } from "./user-bid-card";
import { UserBidsFilterBar } from "./user-bids-filter-bar";

export interface UserBidsViewProps {
  initialData: ListBetsResult | null;
}

export function UserBidsView({ initialData }: UserBidsViewProps) {
  const [bets, setBets] = React.useState<MarketBetWithDetails[]>(
    initialData?.bets ?? [],
  );
  const [total, setTotal] = React.useState<number>(initialData?.total ?? 0);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [dateRange, setDateRange] = React.useState<DateRange>({});
  const [status, setStatus] = React.useState<WinningStatus | "all">("all");
  const [gameType, setGameType] = React.useState<GameType | "all">("all");
  const [page, setPage] = React.useState(1);
  const limit = 30;

  const { executeAsync: executeList, isExecuting: isLoading } =
    useAction(listUserBetsAction);

  const loadBets = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await executeList({
      winStatus: status,
      gameType,
      dateFrom: dateRange.from,
      dateTo: dateRange.to,
      sortBy: "updated_at",
      sortOrder: "desc",
      page,
      limit,
    });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      setBets(res.data.bets);
      setTotal(res.data.total);
    }
  }, [executeList, status, gameType, dateRange.from, dateRange.to, page]);

  const queryKey = JSON.stringify({
    status,
    gameType,
    from: dateRange.from ?? null,
    to: dateRange.to ?? null,
    page,
  });
  const lastQueryKeyRef = React.useRef<string | null>(
    initialData ? queryKey : null,
  );

  React.useEffect(() => {
    if (lastQueryKeyRef.current === queryKey) {
      return;
    }
    lastQueryKeyRef.current = queryKey;
    void loadBets();
  }, [queryKey, loadBets]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-2.5 pb-12">
      <UserBidsFilterBar
        gameType={gameType}
        onGameTypeChange={(g) => {
          setGameType(g);
          setPage(1);
        }}
        dateRange={dateRange}
        onDateRangeChange={(range) => {
          setDateRange(range);
          setPage(1);
        }}
        status={status}
        onStatusChange={(s) => {
          setStatus(s);
          setPage(1);
        }}
      />

      {isLoading && bets.length === 0 ? (
        <div className="space-y-2 py-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl border border-border/50 bg-card"
            />
          ))}
        </div>
      ) : errorMsg ? (
        <div className="rounded-xl bg-destructive/10 p-4 text-center text-xs font-semibold text-destructive">
          {errorMsg}
        </div>
      ) : bets.length === 0 ? (
        <div className="space-y-1.5 rounded-xl border border-border/70 bg-card p-6 text-center">
          <div className="mx-auto flex size-9 items-center justify-center rounded-full bg-muted/60 text-muted-foreground">
            <IconHistory className="size-4" />
          </div>
          <p className="text-xs font-bold text-foreground">No Bets Found</p>
          <p className="mx-auto max-w-xs text-[11px] text-muted-foreground">
            No bids match your active game or date selection.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {bets.map((bet) => (
            <UserBidCard
              key={bet.id}
              bet={bet}
            />
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1.5 text-xs text-muted-foreground">
              <span className="text-[11px] font-semibold">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="h-7 cursor-pointer px-2.5 text-xs font-bold"
                >
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="h-7 cursor-pointer px-2.5 text-xs font-bold"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

