"use client";

import * as React from "react";
import { IconLoader2 } from "@tabler/icons-react";
import { useAction } from "next-safe-action/hooks";
import type {
  PreviewEvaluatedBet,
  PreviewResultFilter,
  PreviewResultStats,
} from "@repo/markets/types";
import { getResultDetailsAction } from "../actions/admin-results.actions";
import { ResultBetsTable } from "./result-bets-table";
import { ResultBetsTabs } from "./result-bets-tabs";

export interface ResultBetsSectionProps {
  resultId: string;
  hideTitle?: boolean;
  initialStats?: PreviewResultStats | null;
  initialBets?: PreviewEvaluatedBet[];
  initialTotalFiltered?: number;
}

export function ResultBetsSection({
  resultId,
  hideTitle = false,
  initialStats,
  initialBets,
  initialTotalFiltered,
}: ResultBetsSectionProps) {
  const [activeTab, setActiveTab] = React.useState<PreviewResultFilter>("win");
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);

  const [bets, setBets] = React.useState<PreviewEvaluatedBet[]>(
    initialBets ?? [],
  );
  const [stats, setStats] = React.useState<PreviewResultStats | null>(
    initialStats ?? null,
  );
  const [totalFiltered, setTotalFiltered] = React.useState<number>(
    initialTotalFiltered ?? 0,
  );
  const [hasLoaded, setHasLoaded] = React.useState(
    Boolean(initialStats && initialBets),
  );

  const { executeAsync, isExecuting } = useAction(getResultDetailsAction);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const skippedInitialRef = React.useRef(
    Boolean(initialStats && initialBets),
  );

  React.useEffect(() => {
    if (!resultId) return;
    if (
      skippedInitialRef.current &&
      activeTab === "win" &&
      debouncedSearch === "" &&
      page === 1 &&
      limit === 25
    ) {
      skippedInitialRef.current = false;
      return;
    }

    let cancelled = false;
    void (async () => {
      const res = await executeAsync({
        resultId,
        filter: activeTab,
        search: debouncedSearch || undefined,
        page,
        limit,
      });
      if (!cancelled && res?.data) {
        setStats(res.data.stats);
        setBets(res.data.bets);
        setTotalFiltered(res.data.totalFiltered);
        setHasLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [resultId, activeTab, debouncedSearch, page, limit, executeAsync]);

  const counts = React.useMemo(
    () => ({
      all: stats?.totalBetsCount ?? 0,
      win: stats?.winningBetsCount ?? 0,
      lost: stats?.losingBetsCount ?? 0,
      unknown: stats?.pendingBetsCount ?? 0,
    }),
    [stats],
  );

  return (
    <div className={`space-y-3.5 ${hideTitle ? "" : "pt-2"}`}>
      {!hideTitle && (
        <div className="flex flex-col justify-between gap-2 pb-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-foreground">
              Participating Player Bets
            </h3>
          </div>
        </div>
      )}

      <ResultBetsTabs
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setPage(1);
        }}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        counts={counts}
      />

      {!hasLoaded && isExecuting ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-card p-6 text-xs text-muted-foreground">
          <IconLoader2 className="size-4 animate-spin text-primary" />
          <span>Loading player bets...</span>
        </div>
      ) : (
        <ResultBetsTable
          items={bets}
          totalItems={totalFiltered}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(l) => {
            setLimit(l);
            setPage(1);
          }}
          isLoading={isExecuting}
        />
      )}
    </div>
  );
}

