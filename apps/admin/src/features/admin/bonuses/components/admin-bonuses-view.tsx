"use client";

import * as React from "react";
import { IconPlus, IconRefresh, IconSearch, IconX } from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import {
  BONUS_KINDS,
  BONUS_KIND_META,
  type AdminBonusStats,
  type BonusItem,
} from "@repo/bonuses/types";
import type { Market } from "@repo/markets/types";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { cn } from "@repo/ui/lib/utils";
import {
  createBonusAction,
  deleteBonusAction,
  getAdminBonusStatsAction,
  listAdminBonusesAction,
  toggleBonusActiveAction,
  toggleBonusFeaturedAction,
  updateBonusAction,
} from "../actions/admin-bonuses.actions";
import { AdminBonusesOverviewTab } from "./admin-bonuses-overview-tab";
import { AdminBonusesTable } from "./admin-bonuses-table";
import { BonusDeleteModal } from "./bonus-delete-modal";
import { BonusFormModal, type BonusModalSavePayload } from "./bonus-form-modal";

const KIND_OPTIONS = [
  { label: "All Types", value: "all" },
  ...BONUS_KINDS.map((k) => ({ label: BONUS_KIND_META[k].label, value: k })),
];

export interface AdminBonusesViewProps {
  initialBonuses: BonusItem[];
  initialStats: AdminBonusStats;
  markets: Market[];
}

export function AdminBonusesView({
  initialBonuses,
  initialStats,
  markets,
}: AdminBonusesViewProps) {
  const [tab, setTab] = React.useState<"overview" | "list">("list");
  const [bonuses, setBonuses] = React.useState<BonusItem[]>(initialBonuses);
  const [stats, setStats] = React.useState<AdminBonusStats>(initialStats);
  const [search, setSearch] = React.useState("");
  const [kindFilter, setKindFilter] = React.useState("all");

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingBonus, setEditingBonus] = React.useState<BonusItem | null>(
    null,
  );
  const [deletingBonus, setDeletingBonus] = React.useState<BonusItem | null>(
    null,
  );

  const { executeAsync: execList, isExecuting: isListRefreshing } = useAction(
    listAdminBonusesAction,
  );
  const { executeAsync: execStats, isExecuting: isStatsRefreshing } = useAction(
    getAdminBonusStatsAction,
  );
  const { executeAsync: execCreate, isExecuting: isCreating } =
    useAction(createBonusAction);
  const { executeAsync: execUpdate, isExecuting: isUpdating } =
    useAction(updateBonusAction);
  const { executeAsync: execToggle } = useAction(toggleBonusActiveAction);
  const { executeAsync: execToggleFeatured } = useAction(
    toggleBonusFeaturedAction,
  );
  const { executeAsync: execDelete, isExecuting: isDeleting } =
    useAction(deleteBonusAction);

  const refreshList = React.useCallback(async () => {
    const res = await execList();
    if (res?.data) {
      setBonuses(res.data);
    }
  }, [execList]);

  const refreshStats = React.useCallback(async () => {
    const res = await execStats({});
    if (res?.data) {
      setStats(res.data);
    }
  }, [execStats]);

  const filteredBonuses = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return bonuses.filter((b) => {
      if (q && !b.name.toLowerCase().includes(q)) return false;
      if (kindFilter !== "all" && b.kind !== kindFilter) return false;
      return true;
    });
  }, [bonuses, search, kindFilter]);

  const handleSave = async (
    payload: BonusModalSavePayload,
    editId?: string,
  ) => {
    if (editId) {
      const res = await execUpdate({ id: editId, ...payload });
      if (res?.data) {
        setBonuses((prev) =>
          prev.map((item) => (item.id === editId ? res.data! : item)),
        );
      }
    } else {
      const res = await execCreate(payload);
      if (res?.data) {
        setBonuses((prev) => [res.data!, ...prev]);
      }
    }
    void refreshStats();
  };

  const handleToggle = React.useCallback(
    async (item: BonusItem) => {
      const nextActive = !item.isActive;
      setBonuses((prev) =>
        prev.map((b) =>
          b.id === item.id ? { ...b, isActive: nextActive } : b,
        ),
      );
      const res = await execToggle({ id: item.id, isActive: nextActive });
      if (res?.data) {
        setBonuses((prev) =>
          prev.map((b) => (b.id === item.id ? res.data! : b)),
        );
      }
      void refreshStats();
    },
    [execToggle, refreshStats],
  );

  const handleToggleFeatured = React.useCallback(
    async (item: BonusItem) => {
      const nextFeatured = !item.isFeatured;
      setBonuses((prev) =>
        prev.map((b) =>
          b.id === item.id ? { ...b, isFeatured: nextFeatured } : b,
        ),
      );
      const res = await execToggleFeatured({
        id: item.id,
        isFeatured: nextFeatured,
      });
      if (res?.data) {
        setBonuses((prev) =>
          prev.map((b) => (b.id === item.id ? res.data! : b)),
        );
      }
    },
    [execToggleFeatured],
  );

  const handleDeleteConfirm = async (id: string) => {
    await execDelete({ id });
    setBonuses((prev) => prev.filter((b) => b.id !== id));
    void refreshStats();
  };

  const selectedKindLabel =
    KIND_OPTIONS.find((opt) => opt.value === kindFilter)?.label ?? "All Types";

  const isRefreshing =
    tab === "overview" ? isStatsRefreshing : isListRefreshing;

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex w-fit items-center rounded-lg border border-border/70 bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("overview");
              if (!stats) void refreshStats();
            }}
            className={cn(
              "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
              tab === "overview"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setTab("list")}
            className={cn(
              "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
              tab === "list"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Campaigns
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingBonus(null);
              setIsModalOpen(true);
            }}
            className="h-8 cursor-pointer gap-1.5 px-3 text-xs font-semibold"
          >
            <IconPlus className="size-3.5" />
            <span>Create Bonus</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isRefreshing}
            onClick={() =>
              void (tab === "overview" ? refreshStats() : refreshList())
            }
            className="h-8 cursor-pointer gap-1.5 border-border/70 px-2.5 text-xs font-semibold shadow-2xs"
          >
            <IconRefresh
              className={cn(
                "size-3.5",
                isRefreshing && "animate-spin text-primary",
              )}
            />
            <span className="hidden sm:inline">
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </span>
          </Button>
        </div>
      </div>

      {tab === "overview" ? (
        <AdminBonusesOverviewTab
          stats={stats}
          isLoading={isStatsRefreshing}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1">
              <IconSearch className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 bg-card pr-8 pl-9 text-xs sm:text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <IconX className="size-3.5" />
                </button>
              )}
            </div>

            <Select
              value={kindFilter}
              onValueChange={(v) => setKindFilter(v ?? "all")}
            >
              <SelectTrigger className="h-9 w-[180px] bg-card text-xs font-medium">
                <SelectValue>{selectedKindLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {KIND_OPTIONS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <AdminBonusesTable
            items={filteredBonuses}
            onEdit={(item) => {
              setEditingBonus(item);
              setIsModalOpen(true);
            }}
            onToggle={(item) => void handleToggle(item)}
            onToggleFeatured={(item) => void handleToggleFeatured(item)}
            onDelete={setDeletingBonus}
            isLoading={isListRefreshing}
          />
        </div>
      )}

      <BonusFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBonus(null);
        }}
        bonus={editingBonus}
        markets={markets}
        onSave={handleSave}
        isPending={isCreating || isUpdating}
      />

      <BonusDeleteModal
        isOpen={Boolean(deletingBonus)}
        onClose={() => setDeletingBonus(null)}
        bonus={deletingBonus}
        onConfirm={handleDeleteConfirm}
        isPending={isDeleting}
      />
    </div>
  );
}
