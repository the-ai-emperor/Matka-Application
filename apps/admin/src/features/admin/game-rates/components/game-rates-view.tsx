"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import { IconPlus, IconRefresh } from "@tabler/icons-react";
import type { CreateGameRateInput } from "@repo/markets/schemas";
import type { AdminGameRatesData, GameRate, Market } from "@repo/markets/types";
import {
  getGameName,
  getGameTypeSortIndex,
  sortGameRates,
} from "@repo/markets/utils";
import { DataTablePagination } from "@repo/ui/components/data-table";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import {
  createGameRateAction,
  deleteGameRateAction,
  listGameRatesAction,
  updateGameRateAction,
} from "../actions/admin-game-rates.actions";
import { GameRateDeleteModal } from "./game-rate-delete-modal";
import { GameRateModal } from "./game-rate-modal";
import { GameRatesFilterBar } from "./game-rates-filter-bar";
import { GameRatesTable } from "./game-rates-table";

export interface GameRatesViewProps {
  initialData?: AdminGameRatesData | null;
}

export function GameRatesView({ initialData = null }: GameRatesViewProps) {
  const [rates, setRates] = React.useState<GameRate[]>(
    initialData?.rates ?? [],
  );
  const [markets, setMarkets] = React.useState<Market[]>(
    initialData?.markets ?? [],
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [marketFilter, setMarketFilter] = React.useState("all");
  const [gameTypeFilter, setGameTypeFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);
  const [editingRate, setEditingRate] = React.useState<GameRate | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [deletingRate, setDeletingRate] = React.useState<GameRate | null>(null);

  const listAction = useAction(listGameRatesAction);
  const createAction = useAction(createGameRateAction);
  const updateAction = useAction(updateGameRateAction);
  const deleteAction = useAction(deleteGameRateAction);

  const { executeAsync: execListRates } = listAction;
  const loadRates = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await execListRates({});
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      setRates(res.data.rates);
      setMarkets(res.data.markets);
    }
  }, [execListRates]);

  const marketOptions = React.useMemo(
    () => [
      { value: "all", label: "All Scopes" },
      { value: "default", label: "Market Defaults Only" },
      ...markets.map((m) => ({
        value: m.id,
        label: m.name
          .trim()
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase()),
      })),
    ],
    [markets],
  );

  const gameTypeOptions = React.useMemo(() => {
    const types = Array.from(new Set(rates.map((r) => r.gameType)));
    types.sort((a, b) => getGameTypeSortIndex(a) - getGameTypeSortIndex(b));
    return [
      { value: "all", label: "All Game Types" },
      ...types.map((t) => ({ value: t, label: getGameName(t) || t })),
    ];
  }, [rates]);

  const filteredRates = React.useMemo(() => {
    const list = rates.filter((r) => {
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !r.gameName.toLowerCase().includes(q) &&
        !r.gameType.toLowerCase().includes(q) &&
        !(r.marketName ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter === "active" && !r.isActive) return false;
      if (statusFilter === "disabled" && r.isActive) return false;
      if (statusFilter === "featured" && !r.isFeatured) return false;
      if (marketFilter === "default" && r.marketId) return false;
      if (
        marketFilter !== "all" &&
        marketFilter !== "default" &&
        r.marketId !== marketFilter
      ) {
        return false;
      }
      if (gameTypeFilter !== "all" && r.gameType !== gameTypeFilter) {
        return false;
      }
      return true;
    });
    return sortGameRates(list);
  }, [rates, searchQuery, statusFilter, marketFilter, gameTypeFilter]);

  const handleSaveRate = async (data: CreateGameRateInput) => {
    if (editingRate) {
      const res = await updateAction.executeAsync({
        id: editingRate.id,
        ...data,
      });
      if (res?.serverError?.message) {
        throw new Error(res.serverError.message);
      }
      if (res?.data) {
        const updated = res.data;
        setRates((prev) =>
          sortGameRates(
            prev.map((item) => (item.id === updated.id ? updated : item)),
          ),
        );
      }
    } else {
      const res = await createAction.executeAsync(data);
      if (res?.serverError?.message) {
        throw new Error(res.serverError.message);
      }
      if (res?.data) {
        const created = res.data;
        setRates((prev) => sortGameRates([...prev, created]));
      }
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    setRates((prev) => prev.map((r) => (r.id === id ? { ...r, isActive } : r)));
    const res = await updateAction.executeAsync({ id, isActive });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      await loadRates();
    }
  };

  const handleToggleFeatured = async (id: string, isFeatured: boolean) => {
    setRates((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isFeatured } : r)),
    );
    const res = await updateAction.executeAsync({ id, isFeatured });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      await loadRates();
    }
  };

  const handleDeleteRate = async (id: string) => {
    const res = await deleteAction.executeAsync({ id });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    setRates((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <Button
          size="sm"
          onClick={() => {
            setEditingRate(null);
            setIsModalOpen(true);
          }}
          className="h-8 cursor-pointer gap-1.5 text-xs font-semibold shadow-xs"
        >
          <IconPlus className="size-3.5" />
          <span>Add Game Rate</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadRates()}
          disabled={listAction.isExecuting}
          className="h-8 cursor-pointer gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          title="Refresh game rates"
        >
          <IconRefresh
            className={cn(
              "size-3.5",
              listAction.isExecuting && "animate-spin text-primary",
            )}
          />
          <span className="hidden sm:inline">
            {listAction.isExecuting ? "Refreshing..." : "Refresh"}
          </span>
        </Button>
      </div>

      <GameRatesFilterBar
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        marketFilter={marketFilter}
        onMarketChange={(val) => {
          setMarketFilter(val);
          setPage(1);
        }}
        marketOptions={marketOptions}
        gameTypeFilter={gameTypeFilter}
        onGameTypeChange={(val) => {
          setGameTypeFilter(val);
          setPage(1);
        }}
        gameTypeOptions={gameTypeOptions}
      />

      {errorMsg ? (
        <div className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
          <span>{errorMsg}</span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => void loadRates()}
          >
            Retry
          </Button>
        </div>
      ) : null}

      <GameRatesTable
        rates={filteredRates.slice((page - 1) * limit, page * limit)}
        onToggleActive={(id, isActive) => void handleToggleActive(id, isActive)}
        onToggleFeatured={(id, isFeatured) =>
          void handleToggleFeatured(id, isFeatured)
        }
        onEdit={(r) => {
          setEditingRate(r);
          setIsModalOpen(true);
        }}
        onDelete={(r) => setDeletingRate(r)}
        topPagination={
          <DataTablePagination
            position="top"
            currentPage={page}
            totalItems={filteredRates.length}
            itemsPerPage={limit}
            onPageChange={setPage}
            onItemsPerPageChange={(l) => {
              setLimit(l);
              setPage(1);
            }}
            showPageSizeSelector
            itemLabel="rates"
          />
        }
      />

      <GameRateModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRate(null);
        }}
        rate={editingRate}
        existingRates={rates}
        markets={markets}
        onSave={handleSaveRate}
        isPending={createAction.isExecuting || updateAction.isExecuting}
      />

      <GameRateDeleteModal
        isOpen={Boolean(deletingRate)}
        onClose={() => setDeletingRate(null)}
        rate={deletingRate}
        onConfirm={handleDeleteRate}
        isPending={deleteAction.isExecuting}
      />
    </div>
  );
}
