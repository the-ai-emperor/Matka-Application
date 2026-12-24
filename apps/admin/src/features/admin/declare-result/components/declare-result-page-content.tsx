"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useApiAction as useAction } from "@/lib/api-client";
import type {
  Market,
  MarketBetWithDetails,
  MarketHoliday,
  MarketResult,
  PreviewEvaluatedBet,
  PreviewResultFilter,
  PreviewResultResponse,
} from "@repo/markets/types";
import {
  computeResultStatus,
  isCanonicalPanna,
  isMarketHolidayOnDate,
} from "@repo/markets/utils";
import { DeleteBetModal } from "@/features/admin/bids/components/delete-bet-modal";
import { EditBetModal } from "@/features/admin/bids/components/edit-bet-modal";
import {
  declareMarketResultAction,
  deleteMarketResultAction,
  getResultsByDateAction,
  previewMarketResultAction,
} from "@/features/admin/results/actions/admin-results.actions";
import { DeleteResultDialog } from "@/features/admin/results/components/delete-result-dialog";
import { ResultBetsSection } from "@/features/admin/results/components/result-bets-section";
import { DeclareResultDatePicker } from "./declare-result-date-picker";
import { DeclareResultDialog } from "./declare-result-dialog";
import { DeclareResultForm } from "./declare-result-form";
import { DeclareResultFormActions } from "./declare-result-form-actions";
import type { AvailableMarketOption } from "./declare-result-market-options-list";
import { DeclareResultPreviewSection } from "./declare-result-preview-section";

function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

const toSec = (t?: string): number => {
  if (!t) return 0;
  const [h, m, s] = t.split(":");
  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
};

function toEditableBet(
  bet: PreviewEvaluatedBet,
  market: Market | undefined,
): MarketBetWithDetails {
  return {
    id: bet.id,
    authId: bet.authId,
    marketId: market?.id ?? "",
    gameType: bet.gameType,
    gameName: bet.gameName,
    session: bet.session,
    primaryOption: bet.primaryOption,
    secondaryOption: bet.secondaryOption,
    amount: bet.amount,
    rateMultiplier:
      bet.amount > 0 ? Math.round(bet.potentialPayout / bet.amount) : 1,
    potentialPayout: bet.potentialPayout,
    winStatus: bet.winStatus,
    winAmount: bet.winAmount,
    betDate: bet.betDate,
    resultId: null,
    createdAt: bet.createdAt,
    updatedAt: bet.createdAt,
    user: {
      id: bet.authId,
      name: bet.userName,
      phone: bet.userPhone,
      isActive: true,
    },
    market: market
      ? {
          id: market.id,
          name: market.name,
          openingTime: market.openingTime,
          closingTime: market.closingTime,
        }
      : null,
  };
}

export interface DeclareResultPageContentProps {
  initialMarkets: Market[];
  initialHolidays: MarketHoliday[];
  initialResults: MarketResult[];
  initialDate: string;
}

export function DeclareResultPageContent({
  initialMarkets,
  initialHolidays,
  initialResults,
  initialDate,
}: DeclareResultPageContentProps) {
  const searchParams = useSearchParams();
  const paramMarketId =
    searchParams?.get("marketId") || searchParams?.get("mechanicId") || "";
  const paramDate = searchParams?.get("date") || "";

  const [resultDate, setResultDate] = React.useState<string>(
    () => paramDate || initialDate,
  );
  const [results, setResults] = React.useState<MarketResult[]>(initialResults);
  const [selectedMarketId, setSelectedMarketId] =
    React.useState<string>(paramMarketId);
  const [openPanna, setOpenPanna] = React.useState<string>("");
  const [closePanna, setClosePanna] = React.useState<string>("");

  const [activeTab, setActiveTab] = React.useState<PreviewResultFilter>("win");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);

  const [previewData, setPreviewData] =
    React.useState<PreviewResultResponse | null>(null);
  const [previewError, setPreviewError] = React.useState<string | null>(null);
  const [hasLoadedPreviewOnce, setHasLoadedPreviewOnce] = React.useState(false);

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [declareError, setDeclareError] = React.useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const [editBet, setEditBet] = React.useState<MarketBetWithDetails | null>(
    null,
  );
  const [deleteBet, setDeleteBet] = React.useState<MarketBetWithDetails | null>(
    null,
  );
  const [refreshTick, setRefreshTick] = React.useState(0);

  const { executeAsync: executeResultsByDate } = useAction(
    getResultsByDateAction,
  );
  const { executeAsync: executePreview, isExecuting: isPreviewExecuting } =
    useAction(previewMarketResultAction);
  const declareAction = useAction(declareMarketResultAction);
  const deleteAction = useAction(deleteMarketResultAction);

  const [prevParamDate, setPrevParamDate] = React.useState(paramDate);
  if (paramDate && paramDate !== prevParamDate) {
    setPrevParamDate(paramDate);
    setResultDate(paramDate);
  }

  const fetchResultsForDate = React.useCallback(
    async (date: string) => {
      const res = await executeResultsByDate({ resultDate: date });
      if (res?.data) {
        setResults(res.data);
      }
    },
    [executeResultsByDate],
  );

  const lastFetchedDateRef = React.useRef<string>(initialDate);
  React.useEffect(() => {
    if (lastFetchedDateRef.current === resultDate) {
      return;
    }
    lastFetchedDateRef.current = resultDate;
    void fetchResultsForDate(resultDate);
  }, [resultDate, fetchResultsForDate]);

  const resultsMap = React.useMemo(() => {
    const map: Record<string, MarketResult> = {};
    for (const r of results) {
      if (r.resultDate === resultDate) {
        map[r.marketId] = r;
      }
    }
    return map;
  }, [results, resultDate]);

  const availableMarkets: AvailableMarketOption[] = React.useMemo(() => {
    const list: AvailableMarketOption[] = initialMarkets.map((m) => {
      const r = resultsMap[m.id];
      const status = computeResultStatus(r);
      const isFull = status === "full";
      const isHalf = status === "half";
      const holidayInfo = isMarketHolidayOnDate(m, resultDate, initialHolidays);

      return {
        market: m,
        isHalfDeclared: isHalf,
        isFullDeclared: isFull,
        savedOpenPanna: r?.openPanna,
        savedClosePanna: r?.closePanna,
        resultId: r?.id,
        isHoliday: holidayInfo.isHoliday,
        holidayReason: holidayInfo.holidayReason,
      };
    });

    const getSortRank = (item: AvailableMarketOption): number => {
      if (item.isFullDeclared) return 2;
      if (item.isHoliday) return 1;
      return 0;
    };

    list.sort((a, b) => {
      const rankDiff = getSortRank(a) - getSortRank(b);
      if (rankDiff !== 0) {
        return rankDiff;
      }
      const diff = toSec(a.market.openingTime) - toSec(b.market.openingTime);
      return diff !== 0
        ? diff
        : a.market.name.localeCompare(b.market.name, undefined, {
            sensitivity: "base",
          });
    });

    return list;
  }, [initialMarkets, initialHolidays, resultsMap, resultDate]);

  const selectedMarket = availableMarkets.find(
    (m) => m.market.id === selectedMarketId,
  );

  const syncInputsFromOption = React.useCallback(
    (found: AvailableMarketOption | undefined) => {
      if (found?.isFullDeclared) {
        setOpenPanna(found.savedOpenPanna || "");
        setClosePanna(found.savedClosePanna || "");
      } else if (found?.isHalfDeclared) {
        setOpenPanna(found.savedOpenPanna || "");
        setClosePanna("");
      } else if (found?.savedOpenPanna) {
        setOpenPanna(found.savedOpenPanna);
        setClosePanna(found.savedClosePanna || "");
      } else {
        setOpenPanna("");
        setClosePanna("");
      }
    },
    [],
  );

  const handleSelectMarket = React.useCallback(
    (id: string) => {
      setSelectedMarketId(id);
      setPage(1);
      setSearch("");
      setActiveTab("win");
      setPreviewData(null);
      setPreviewError(null);
      setHasLoadedPreviewOnce(false);
      const found = availableMarkets.find((m) => m.market.id === id);
      syncInputsFromOption(found);
    },
    [availableMarkets, syncInputsFromOption],
  );

  const lastSyncedRef = React.useRef<string>("");
  React.useEffect(() => {
    if (!selectedMarketId) return;
    const found = availableMarkets.find(
      (m) => m.market.id === selectedMarketId,
    );
    const key = `${selectedMarketId}:${resultDate}:${found?.resultId ?? "none"}:${found?.isHalfDeclared}:${found?.isFullDeclared}`;
    if (lastSyncedRef.current !== key) {
      lastSyncedRef.current = key;
      syncInputsFromOption(found);
    }
  }, [selectedMarketId, resultDate, availableMarkets, syncInputsFromOption]);

  const handleDateChange = (date: string) => {
    setResultDate(date);
    setPage(1);
    setSearch("");
    setActiveTab("win");
    setPreviewData(null);
    setPreviewError(null);
    setHasLoadedPreviewOnce(false);
  };

  const isHalfDeclared = Boolean(selectedMarket?.isHalfDeclared);
  const isFullDeclared = Boolean(selectedMarket?.isFullDeclared);
  const isOpenPannaValid =
    openPanna.length === 3 && isCanonicalPanna(openPanna);
  const isClosePannaValid =
    closePanna.length === 3 && isCanonicalPanna(closePanna);

  const effectiveOpenPanna =
    isHalfDeclared || isFullDeclared
      ? selectedMarket?.savedOpenPanna || openPanna
      : openPanna;
  const effectiveOpenValid =
    effectiveOpenPanna.length === 3 && isCanonicalPanna(effectiveOpenPanna);

  const debouncedSearch = useDebounce(search, 300);

  const canPreview = Boolean(
    selectedMarketId &&
    !isFullDeclared &&
    (isHalfDeclared
      ? isClosePannaValid && effectiveOpenValid
      : isOpenPannaValid),
  );

  React.useEffect(() => {
    if (!canPreview) {
      return;
    }

    let cancelled = false;
    void (async () => {
      setPreviewError(null);
      const res = await executePreview({
        marketId: selectedMarketId,
        resultDate,
        openPanna: effectiveOpenPanna,
        closePanna: isClosePannaValid ? closePanna : null,
        filter: activeTab,
        search: debouncedSearch || undefined,
        page,
        limit,
      });

      if (cancelled) return;
      if (res?.serverError?.message) {
        setPreviewError(res.serverError.message);
      } else if (res?.data) {
        setPreviewData(res.data);
        setHasLoadedPreviewOnce(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    canPreview,
    selectedMarketId,
    resultDate,
    effectiveOpenPanna,
    isClosePannaValid,
    closePanna,
    activeTab,
    debouncedSearch,
    page,
    limit,
    refreshTick,
    executePreview,
  ]);

  const stats = previewData?.stats ?? null;
  const previewBets = previewData?.bets ?? [];
  const totalFiltered = previewData?.totalFiltered ?? 0;

  const counts = React.useMemo(() => {
    if (!stats) return { all: 0, win: 0, lost: 0, unknown: 0 };
    return {
      all: stats.totalBetsCount,
      win: stats.winningBetsCount,
      lost: stats.losingBetsCount,
      unknown: stats.pendingBetsCount,
    };
  }, [stats]);

  const declareMode: "half" | "full" | null = React.useMemo(() => {
    if (!selectedMarketId || isFullDeclared) return null;
    if (isHalfDeclared) return isClosePannaValid ? "full" : null;
    if (isOpenPannaValid && isClosePannaValid) return "full";
    if (isOpenPannaValid && !closePanna) return "half";
    return null;
  }, [
    selectedMarketId,
    isFullDeclared,
    isHalfDeclared,
    isOpenPannaValid,
    isClosePannaValid,
    closePanna,
  ]);

  const canDeclare = Boolean(declareMode) && !isFullDeclared;
  const hasDeclaredResult = Boolean(
    selectedMarket?.resultId && (isHalfDeclared || isFullDeclared),
  );

  const handleConfirmDeclare = async () => {
    if (!selectedMarket || !declareMode) return;
    setDeclareError(null);

    const res = await declareAction.executeAsync({
      marketId: selectedMarket.market.id,
      resultDate,
      declareType: declareMode,
      openPanna: effectiveOpenPanna,
      closePanna: declareMode === "full" ? closePanna : null,
    });

    if (res?.serverError?.message) {
      setDeclareError(res.serverError.message);
      return;
    }

    if (res?.data?.result) {
      const saved = res.data.result;
      setResults((prev) => {
        const filtered = prev.filter((r) => r.id !== saved.id);
        return [...filtered, saved];
      });
      setIsDialogOpen(false);
      setSelectedMarketId("");
      setOpenPanna("");
      setClosePanna("");
      setSearch("");
      setPage(1);
      setActiveTab("win");
      setPreviewData(null);
      setPreviewError(null);
      setHasLoadedPreviewOnce(false);
      lastSyncedRef.current = "";
    }
  };

  const handleDeleteCurrentResult = async () => {
    const resultId = selectedMarket?.resultId;
    if (!resultId) return;
    setDeleteError(null);

    const res = await deleteAction.executeAsync({ resultId });
    if (res?.serverError?.message) {
      setDeleteError(res.serverError.message);
      return;
    }

    setResults((prev) => prev.filter((r) => r.id !== resultId));
    setIsDeleteDialogOpen(false);
    setOpenPanna("");
    setClosePanna("");
    setPreviewData(null);
    setHasLoadedPreviewOnce(false);
  };

  return (
    <div className="space-y-2.5 sm:space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <DeclareResultDatePicker
          date={resultDate}
          onDateChange={handleDateChange}
          className="w-auto shrink-0"
        />
        <DeclareResultFormActions
          canDeclare={canDeclare}
          onOpenDeclareDialog={() => {
            setDeclareError(null);
            setIsDialogOpen(true);
          }}
          declareMode={declareMode}
          isFullDeclared={isFullDeclared}
          hasDeclaredResult={hasDeclaredResult}
          onOpenDeleteDialog={() => {
            setDeleteError(null);
            setIsDeleteDialogOpen(true);
          }}
        />
      </div>

      <DeclareResultForm
        availableMarkets={availableMarkets}
        selectedMarketId={selectedMarketId}
        onSelectMarketId={handleSelectMarket}
        openPanna={openPanna}
        onOpenPannaChange={setOpenPanna}
        closePanna={closePanna}
        onClosePannaChange={setClosePanna}
        isHalfDeclared={isHalfDeclared}
        isFullDeclared={isFullDeclared}
      />

      {isFullDeclared && selectedMarket?.resultId ? (
        <ResultBetsSection resultId={selectedMarket.resultId} />
      ) : (
        <DeclareResultPreviewSection
          canPreview={canPreview}
          previewError={previewError}
          isPreviewLoading={isPreviewExecuting && !hasLoadedPreviewOnce}
          isPreviewFetching={isPreviewExecuting && hasLoadedPreviewOnce}
          stats={stats}
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setPage(1);
          }}
          counts={counts}
          search={search}
          onSearchChange={(text) => {
            setSearch(text);
            setPage(1);
          }}
          previewBets={previewBets}
          totalFiltered={totalFiltered}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(l) => {
            setLimit(l);
            setPage(1);
          }}
          onEditBet={(bet) =>
            setEditBet(toEditableBet(bet, selectedMarket?.market))
          }
          onDeleteBet={(bet) =>
            setDeleteBet(toEditableBet(bet, selectedMarket?.market))
          }
        />
      )}

      <DeclareResultDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        mode={declareMode}
        marketName={selectedMarket?.market.name || "Selected Market"}
        resultDate={resultDate}
        stats={stats}
        openPanna={effectiveOpenPanna}
        closePanna={closePanna}
        onConfirm={handleConfirmDeclare}
        isPending={declareAction.isExecuting}
        errorMessage={declareError}
      />

      <EditBetModal
        bet={editBet}
        isOpen={Boolean(editBet)}
        onClose={() => setEditBet(null)}
        onUpdated={() => setRefreshTick((t) => t + 1)}
      />

      <DeleteBetModal
        bet={deleteBet}
        isOpen={Boolean(deleteBet)}
        onClose={() => setDeleteBet(null)}
        onDeleted={() => setRefreshTick((t) => t + 1)}
      />

      <DeleteResultDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={() => void handleDeleteCurrentResult()}
        isPending={deleteAction.isExecuting}
        marketName={selectedMarket?.market.name || "Selected Market"}
        resultDate={resultDate}
        resultOutcome={
          selectedMarket?.savedOpenPanna
            ? `${selectedMarket.savedOpenPanna} - ${selectedMarket.savedClosePanna || "***"}`
            : null
        }
        errorMessage={deleteError}
      />
    </div>
  );
}
