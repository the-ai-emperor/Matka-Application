"use client";

import * as React from "react";
import { useApiAction as useAction } from "@/lib/api-client";
import { IconPlus, IconRefresh } from "@tabler/icons-react";
import type {
  CreateMarketHolidayInput,
  CreateMarketInput,
} from "@repo/markets/schemas";
import type {
  AdminMarketsData,
  Market,
  MarketHoliday,
  MarketResult,
} from "@repo/markets/types";
import { computeMarketStatus } from "@repo/markets/utils";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";
import {
  createMarketAction,
  createMarketHolidayAction,
  deleteMarketAction,
  deleteMarketHolidayAction,
  listMarketsAction,
  updateMarketAction,
} from "../actions/admin-markets.actions";
import { MarketDeleteModal } from "./market-delete-modal";
import { MarketHolidaysModal } from "./market-holidays-modal";
import { MarketModal } from "./market-modal";
import { MarketsKpiCards } from "./markets-kpi-cards";
import { MarketsTable } from "./markets-table";

export interface MarketsViewProps {
  initialData?: AdminMarketsData | null;
}

export function MarketsView({ initialData = null }: MarketsViewProps) {
  const [markets, setMarkets] = React.useState<Market[]>(
    initialData?.markets ?? [],
  );
  const [holidays, setHolidays] = React.useState<MarketHoliday[]>(
    initialData?.holidays ?? [],
  );
  const [resultsMap, setResultsMap] = React.useState<
    Record<string, MarketResult>
  >(initialData?.resultsMap ?? {});
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [editingMarket, setEditingMarket] = React.useState<Market | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [holidayManagingMarket, setHolidayManagingMarket] =
    React.useState<Market | null>(null);
  const [deletingMarket, setDeletingMarket] = React.useState<Market | null>(
    null,
  );

  const listAction = useAction(listMarketsAction);
  const createAction = useAction(createMarketAction);
  const updateAction = useAction(updateMarketAction);
  const deleteAction = useAction(deleteMarketAction);
  const createHolidayAct = useAction(createMarketHolidayAction);
  const deleteHolidayAct = useAction(deleteMarketHolidayAction);

  const { executeAsync: execListMarkets } = listAction;
  const loadMarkets = React.useCallback(async () => {
    setErrorMsg(null);
    const res = await execListMarkets();
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    if (res?.data) {
      setMarkets(res.data.markets);
      setHolidays(res.data.holidays);
      setResultsMap(res.data.resultsMap ?? {});
    }
  }, [execListMarkets]);

  const filteredMarkets = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return markets.filter((m) => {
      if (q && !m.name.toLowerCase().includes(q)) return false;
      if (statusFilter === "all") return true;
      const c = computeMarketStatus(m, holidays, resultsMap[m.id]);
      if (statusFilter === "holiday") return c.isTodayHoliday;
      if (statusFilter === "opened") {
        return c.status === "opened" || c.status === "open";
      }
      return c.status === statusFilter;
    });
  }, [markets, holidays, resultsMap, searchQuery, statusFilter]);

  const handleSaveMarket = async (data: CreateMarketInput): Promise<void> => {
    if (editingMarket) {
      const res = await updateAction.executeAsync({
        id: editingMarket.id,
        ...data,
      });
      if (res?.serverError?.message) {
        throw new Error(res.serverError.message);
      }
      if (res?.data) {
        const updated = res.data;
        setMarkets((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
      }
    } else {
      const res = await createAction.executeAsync(data);
      if (res?.serverError?.message) {
        throw new Error(res.serverError.message);
      }
      await loadMarkets();
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    setMarkets((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isActive } : m)),
    );
    const res = await updateAction.executeAsync({ id, isActive });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      await loadMarkets();
    } else if (res?.data) {
      const updated = res.data;
      setMarkets((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m)),
      );
    }
  };

  const handleToggleHoliday = async (id: string, isHoliday: boolean) => {
    setMarkets((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isHoliday } : m)),
    );
    const res = await updateAction.executeAsync({ id, isHoliday });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      await loadMarkets();
    } else if (res?.data) {
      const updated = res.data;
      setMarkets((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m)),
      );
    }
  };

  const handleDeleteMarket = async (id: string) => {
    const res = await deleteAction.executeAsync({ id });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    setMarkets((prev) => prev.filter((m) => m.id !== id));
    setHolidays((prev) => prev.filter((h) => h.marketId !== id));
  };

  const handleCreateHoliday = async (data: CreateMarketHolidayInput) => {
    const res = await createHolidayAct.executeAsync(data);
    if (res?.serverError?.message) {
      throw new Error(res.serverError.message);
    }
    if (res?.data) {
      const created = res.data;
      setHolidays((prev) => [created, ...prev]);
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    const res = await deleteHolidayAct.executeAsync({ id });
    if (res?.serverError?.message) {
      setErrorMsg(res.serverError.message);
      return;
    }
    setHolidays((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <Button
          size="sm"
          onClick={() => {
            setEditingMarket(null);
            setIsModalOpen(true);
          }}
          className="h-8 cursor-pointer gap-1.5 text-xs font-semibold shadow-xs"
        >
          <IconPlus className="size-3.5" />
          <span>Add Market</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadMarkets()}
          disabled={listAction.isExecuting}
          className="h-8 cursor-pointer gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          title="Refresh markets"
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

      <MarketsKpiCards
        markets={markets}
        holidays={holidays}
        resultsMap={resultsMap}
      />

      {errorMsg ? (
        <div className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
          <span>{errorMsg}</span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => void loadMarkets()}
          >
            Retry
          </Button>
        </div>
      ) : null}

      <MarketsTable
        markets={filteredMarkets}
        holidays={holidays}
        resultsMap={resultsMap}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        onToggleActive={(id, isActive) => void handleToggleActive(id, isActive)}
        onToggleHoliday={(id, isHoliday) =>
          void handleToggleHoliday(id, isHoliday)
        }
        onEdit={(m) => {
          setEditingMarket(m);
          setIsModalOpen(true);
        }}
        onDelete={(m) => setDeletingMarket(m)}
      />

      <MarketModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMarket(null);
        }}
        market={editingMarket}
        onSave={handleSaveMarket}
        onManageHolidays={(m) => setHolidayManagingMarket(m)}
        isPending={createAction.isExecuting || updateAction.isExecuting}
      />

      <MarketHolidaysModal
        isOpen={Boolean(holidayManagingMarket)}
        onClose={() => setHolidayManagingMarket(null)}
        market={holidayManagingMarket}
        holidays={holidays}
        onCreateHoliday={handleCreateHoliday}
        onDeleteHoliday={handleDeleteHoliday}
        isPending={createHolidayAct.isExecuting || deleteHolidayAct.isExecuting}
      />

      <MarketDeleteModal
        isOpen={Boolean(deletingMarket)}
        onClose={() => setDeletingMarket(null)}
        market={deletingMarket}
        onConfirm={handleDeleteMarket}
        isPending={deleteAction.isExecuting}
      />
    </div>
  );
}
