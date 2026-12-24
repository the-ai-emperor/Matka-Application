"use client";

import * as React from "react";
import Link from "next/link";
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type RowPinningState,
  type SortingState,
} from "@tanstack/react-table";
import {
  IconDice5,
  IconExternalLink,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import { useApiAction as useAction } from "@/lib/api-client";
import type {
  BetSession,
  GameType,
  Market,
  MarketBetWithDetails,
  WinningStatus,
} from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import {
  AdvanceDataTable,
  DataTablePagination,
  RowPinButton,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { listAdminBetsAction } from "@/features/admin/bids/actions/admin-bids.actions";
import { listMarketsAction } from "@/features/admin/markets/actions/admin-markets.actions";

const STATUS_OPTIONS: { label: string; value: WinningStatus | "all" }[] = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Won", value: "win" },
  { label: "Lost", value: "lost" },
  { label: "Refunded", value: "refunded" },
];

const GAME_OPTIONS: { label: string; value: GameType | "all" }[] = [
  { label: "All Game Types", value: "all" },
  { label: "Single Ank", value: "single_ank" },
  { label: "Jodi", value: "jodi" },
  { label: "Single Panna", value: "single_panna" },
  { label: "Double Panna", value: "double_panna" },
  { label: "Triple Panna", value: "triple_panna" },
  { label: "Half Sangam", value: "half_sangam" },
  { label: "Full Sangam", value: "full_sangam" },
];

const SESSION_OPTIONS: { label: string; value: BetSession | "all" }[] = [
  { label: "All Sessions", value: "all" },
  { label: "Open Session", value: "open" },
  { label: "Close Session", value: "close" },
];

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const coreRowModel = getCoreRowModel<MarketBetWithDetails>();
const getRowId = (row: MarketBetWithDetails) => row.id;

export function UserBetsTab({ userId }: { userId: string }) {
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [status, setStatus] = React.useState<WinningStatus | "all">("all");
  const [gameType, setGameType] = React.useState<GameType | "all">("all");
  const [marketId, setMarketId] = React.useState<string>("all");
  const [session, setSession] = React.useState<BetSession | "all">("all");
  const [sortBy, setSortBy] = React.useState<
    "created_at" | "amount" | "game_type" | "win_status"
  >("created_at");
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("desc");
  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });

  const [bets, setBets] = React.useState<MarketBetWithDetails[]>([]);
  const [total, setTotal] = React.useState(0);
  const [markets, setMarkets] = React.useState<Market[]>([]);
  const [hasLoaded, setHasLoaded] = React.useState(false);

  const { executeAsync: executeBets, isExecuting: isLoading } =
    useAction(listAdminBetsAction);
  const { executeAsync: executeMarkets } = useAction(listMarketsAction);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await executeMarkets();
      if (!cancelled && res?.data?.markets) {
        setMarkets(res.data.markets);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [executeMarkets]);

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await executeBets({
        authId: userId,
        search: debouncedSearch.trim() || undefined,
        winStatus: status,
        gameType,
        marketId,
        session,
        page,
        limit,
        sortBy,
        sortOrder,
      });
      if (!cancelled && res?.data) {
        setBets(res.data.bets);
        setTotal(res.data.total);
        setHasLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    userId,
    debouncedSearch,
    status,
    gameType,
    marketId,
    session,
    page,
    limit,
    sortBy,
    sortOrder,
    executeBets,
  ]);

  const sorting = React.useMemo<SortingState>(
    () => [{ id: sortBy, desc: sortOrder === "desc" }],
    [sortBy, sortOrder],
  );

  const handleSortingChange: OnChangeFn<SortingState> = React.useCallback(
    (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      if (next.length > 0 && next[0]) {
        const id = next[0].id as
          "created_at" | "amount" | "game_type" | "win_status";
        setSortBy(id);
        setSortOrder(next[0].desc ? "desc" : "asc");
      } else {
        setSortBy("created_at");
        setSortOrder("desc");
      }
      setPage(1);
    },
    [sorting],
  );

  const marketOptions = React.useMemo(
    () => [
      { label: "All Markets", value: "all" },
      ...markets.map((m) => ({ label: m.name, value: m.id })),
    ],
    [markets],
  );

  const hasActiveFilters = Boolean(
    search ||
    status !== "all" ||
    gameType !== "all" ||
    marketId !== "all" ||
    session !== "all",
  );

  const handleResetFilters = () => {
    setSearch("");
    setStatus("all");
    setGameType("all");
    setMarketId("all");
    setSession("all");
    setPage(1);
  };

  const columns = React.useMemo<ColumnDef<MarketBetWithDetails>[]>(
    () => [
      {
        id: "pin",
        header: () => <span className="sr-only">Pin</span>,
        cell: ({ row }) => <RowPinButton row={row} />,
        enableSorting: false,
        enableHiding: false,
        size: 36,
      },
      {
        id: "record_no",
        header: "#",
        cell: ({ row }) => (
          <span className="block w-6 text-center font-mono text-xs text-muted-foreground">
            {(page - 1) * limit + row.index + 1}
          </span>
        ),
        enableSorting: false,
        size: 44,
      },
      {
        id: "id",
        header: "Bet ID",
        cell: ({ row }) => (
          <Link
            href={`/bids/detail?id=${encodeURIComponent(row.original.id)}`}
            className="inline-flex items-center gap-1 font-mono text-xs font-bold text-primary hover:underline"
          >
            <span>#{row.original.id.slice(0, 8)}</span>
            <IconExternalLink className="size-3 shrink-0 opacity-60" />
          </Link>
        ),
        enableSorting: false,
      },
      {
        id: "market",
        header: "Market",
        cell: ({ row }) => {
          const b = row.original;
          return (
            <Link
              href={`/markets/detail?id=${encodeURIComponent(b.marketId)}`}
              className="inline-flex max-w-[180px] items-center gap-1 truncate text-xs font-bold text-foreground hover:text-primary hover:underline"
            >
              <span className="truncate">{b.market?.name || "Market"}</span>
              <IconExternalLink className="size-3 shrink-0 opacity-60" />
            </Link>
          );
        },
        enableSorting: false,
      },
      {
        id: "game_type",
        accessorKey: "gameName",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Game Type"
          />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground capitalize">
            {row.original.gameName}
          </span>
        ),
      },
      {
        id: "session",
        header: "Session",
        cell: ({ row }) =>
          row.original.session ? (
            <Badge
              variant="outline"
              className="border-purple-500/20 bg-purple-500/10 text-[10px] text-purple-400 capitalize"
            >
              {row.original.session}
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
        enableSorting: false,
      },
      {
        id: "option",
        header: "Selected Number",
        cell: ({ row }) => {
          const b = row.original;
          const val = b.secondaryOption
            ? `${b.primaryOption} × ${b.secondaryOption}`
            : b.primaryOption;
          return (
            <span className="font-mono text-xs font-bold text-foreground">
              {val}
            </span>
          );
        },
        enableSorting: false,
      },
      {
        id: "amount",
        accessorKey: "amount",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Stake Amount"
          />
        ),
        sortDescFirst: true,
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-foreground">
            {formatRupees(row.original.amount)}
          </span>
        ),
      },
      {
        id: "win_status",
        accessorKey: "winStatus",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Status"
          />
        ),
        cell: ({ row }) => {
          const st = row.original.winStatus;
          const cl =
            st === "win"
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400"
              : st === "lost"
                ? "border-rose-500/20 bg-rose-500/10 text-rose-500 dark:text-rose-400"
                : "border-amber-500/20 bg-amber-500/10 text-amber-500 dark:text-amber-400";
          return (
            <Badge
              variant="outline"
              className={`${cl} text-[10px] font-bold uppercase`}
            >
              {st}
            </Badge>
          );
        },
      },
      {
        id: "win_amount",
        header: "Win Amount",
        cell: ({ row }) => {
          const b = row.original;
          if (b.winStatus !== "win" && (!b.winAmount || b.winAmount <= 0)) {
            return <span className="text-xs text-muted-foreground">—</span>;
          }
          return (
            <span className="font-mono text-xs font-bold text-emerald-500">
              {formatRupees(b.winAmount || 0)}
            </span>
          );
        },
        enableSorting: false,
      },
      {
        id: "created_at",
        accessorKey: "createdAt",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Bid Date"
          />
        ),
        sortDescFirst: true,
        cell: ({ row }) => {
          const d = new Date(row.original.createdAt);
          return (
            <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
              {Number.isNaN(d.getTime())
                ? row.original.createdAt
                : dateTimeFormatter.format(d)}
            </span>
          );
        },
      },
    ],
    [page, limit],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: bets,
    columns,
    state: { sorting, rowPinning },
    enableRowPinning: true,
    enableColumnPinning: true,
    manualSorting: true,
    enableSortingRemoval: false,
    onRowPinningChange: setRowPinning,
    onSortingChange: handleSortingChange,
    getCoreRowModel: coreRowModel,
    getRowId,
  });

  const statusLabel =
    STATUS_OPTIONS.find((o) => o.value === status)?.label ?? "All Statuses";
  const gameLabel =
    GAME_OPTIONS.find((o) => o.value === gameType)?.label ?? "All Game Types";
  const marketLabel =
    marketOptions.find((o) => o.value === marketId)?.label ?? "All Markets";
  const sessionLabel =
    SESSION_OPTIONS.find((o) => o.value === session)?.label ?? "All Sessions";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <IconSearch className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-8 bg-card pr-7 pl-8 text-xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <IconX className="size-3.5" />
            </button>
          )}
        </div>

        <Select
          value={status}
          onValueChange={(v) => {
            setStatus((v ?? "all") as WinningStatus | "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-[125px] bg-card text-xs">
            <SelectValue>{statusLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className="text-xs"
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={gameType}
          onValueChange={(v) => {
            setGameType((v ?? "all") as GameType | "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 min-w-[135px] bg-card text-xs">
            <SelectValue>{gameLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {GAME_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className="text-xs"
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={marketId}
          onValueChange={(v) => {
            setMarketId(v ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 min-w-[135px] bg-card text-xs">
            <SelectValue>{marketLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {marketOptions.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className="text-xs"
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={session}
          onValueChange={(v) => {
            setSession((v ?? "all") as BetSession | "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="h-8 w-[125px] bg-card text-xs">
            <SelectValue>{sessionLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {SESSION_OPTIONS.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className="text-xs"
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetFilters}
            className="h-8 cursor-pointer px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            Reset
          </Button>
        )}
      </div>

      {hasLoaded && !isLoading && bets.length === 0 ? (
        <div className="space-y-2 rounded-xl border border-dashed border-border/70 bg-card p-12 text-center">
          <IconDice5 className="mx-auto size-8 text-muted-foreground" />
          <p className="text-sm font-semibold text-foreground">No Bets Found</p>
        </div>
      ) : (
        <AdvanceDataTable
          table={table}
          isLoading={isLoading}
          emptyTitle="No bets found"
          emptyDescription="No bid records match your active filters."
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
              showPageSizeSelector={true}
              itemLabel="bets"
            />
          }
          tableControls={<TableViewOptions table={table} />}
        />
      )}
    </div>
  );
}
