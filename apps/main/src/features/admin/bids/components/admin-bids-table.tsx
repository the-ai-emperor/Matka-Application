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
  type VisibilityState,
} from "@tanstack/react-table";
import { IconEdit, IconExternalLink, IconTrash } from "@tabler/icons-react";
import { PhoneLink } from "@repo/common/components/phone-link";
import type { MarketBetWithDetails } from "@repo/markets/types";
import { formatResultString } from "@repo/markets/utils";
import { formatRupees } from "@repo/transactions/utils";
import {
  AdvanceDataTable,
  RowPinButton,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";

const coreRowModel = getCoreRowModel<MarketBetWithDetails>();
const getRowId = (row: MarketBetWithDetails) => row.id;

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface AdminBidsTableProps {
  bets: MarketBetWithDetails[];
  isLoading?: boolean;
  onEdit: (bet: MarketBetWithDetails) => void;
  onDelete: (bet: MarketBetWithDetails) => void;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (sortBy: string, sortDirection: "asc" | "desc") => void;
  page?: number;
  limit?: number;
  topPagination?: React.ReactNode;
}

const BidRowActions = React.memo(function BidRowActions({
  bet,
  onEdit,
  onDelete,
}: {
  bet: MarketBetWithDetails;
  onEdit: (bet: MarketBetWithDetails) => void;
  onDelete: (bet: MarketBetWithDetails) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        type="button"
        size="xs"
        variant="outline"
        onClick={() => onEdit(bet)}
        className="h-6 cursor-pointer gap-1 border border-border px-1.5 text-muted-foreground hover:text-foreground"
        title="Edit Bet"
      >
        <IconEdit className="size-3" />
        <span className="hidden sm:inline">Edit</span>
      </Button>
      <Button
        type="button"
        size="xs"
        variant="destructive"
        onClick={() => onDelete(bet)}
        className="h-6 cursor-pointer gap-1 px-1.5"
        title="Delete Bet"
      >
        <IconTrash className="size-3" />
        <span>Delete</span>
      </Button>
    </div>
  );
});

export function AdminBidsTable({
  bets,
  isLoading = false,
  onEdit,
  onDelete,
  sortBy = "created_at",
  sortDirection = "desc",
  onSortChange,
  page = 1,
  limit = 25,
  topPagination,
}: AdminBidsTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const sorting = React.useMemo<SortingState>(
    () => [{ id: sortBy, desc: sortDirection === "desc" }],
    [sortBy, sortDirection],
  );

  const handleSortingChange: OnChangeFn<SortingState> = React.useCallback(
    (updater) => {
      if (!onSortChange) return;
      const next = typeof updater === "function" ? updater(sorting) : updater;
      const first = next[0];
      if (first) {
        onSortChange(first.id, first.desc ? "desc" : "asc");
      } else {
        onSortChange("created_at", "desc");
      }
    },
    [sorting, onSortChange],
  );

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
        accessorKey: "id",
        header: "Bet ID",
        cell: ({ row }) => (
          <Link
            href={`/admin/bids/${encodeURIComponent(row.original.id)}`}
            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary hover:underline"
          >
            <span>{row.original.id.slice(0, 8)}</span>
            <IconExternalLink className="size-3 opacity-60" />
          </Link>
        ),
        enableSorting: false,
      },
      {
        id: "playerName",
        accessorFn: (row) => row.user?.name || "",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Player Name"
          />
        ),
        cell: ({ row }) => (
          <Link
            href={`/admin/user/${encodeURIComponent(row.original.authId)}`}
            className="inline-flex items-center gap-1 truncate text-xs font-bold text-primary hover:underline"
          >
            <span className="truncate">
              {row.original.user?.name || "Player"}
            </span>
            <IconExternalLink className="size-3 shrink-0 opacity-60" />
          </Link>
        ),
        enableSorting: false,
      },
      {
        id: "playerMobile",
        header: "Mobile Number",
        cell: ({ row }) => <PhoneLink phone={row.original.user?.phone} />,
        enableSorting: false,
      },
      {
        id: "market",
        header: "Market",
        cell: ({ row }) => (
          <Link
            href={`/admin/markets/${encodeURIComponent(row.original.marketId)}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary hover:underline"
          >
            <span>{row.original.market?.name || "—"}</span>
            <IconExternalLink className="size-3 opacity-60" />
          </Link>
        ),
        enableSorting: false,
      },
      {
        id: "game_type",
        accessorKey: "gameType",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Game Type"
          />
        ),
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className="border-blue-500/20 bg-blue-500/10 text-blue-400 uppercase"
          >
            {row.original.gameType.replace(/_/g, " ")}
          </Badge>
        ),
      },
      {
        id: "session",
        header: "Session",
        cell: ({ row }) =>
          row.original.session ? (
            <Badge
              variant="outline"
              className="border-purple-500/20 bg-purple-500/10 text-purple-400 capitalize"
            >
              {row.original.session}
            </Badge>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
        enableSorting: false,
      },
      {
        id: "number",
        header: "Number",
        cell: ({ row }) => (
          <span className="rounded border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
            {row.original.primaryOption +
              (row.original.secondaryOption
                ? ` × ${row.original.secondaryOption}`
                : "")}
          </span>
        ),
        enableSorting: false,
      },
      {
        id: "amount",
        accessorKey: "amount",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Amount"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-foreground">
            {formatRupees(row.original.amount)}
          </span>
        ),
        sortDescFirst: true,
      },
      {
        id: "potential_payout",
        accessorKey: "potentialPayout",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Potential Win"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-purple-400">
            {formatRupees(row.original.potentialPayout)}
          </span>
        ),
        enableSorting: false,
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
          if (st === "win") {
            return (
              <Badge
                variant="outline"
                className="gap-1 border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 font-bold tracking-wider text-emerald-600 uppercase shadow-2xs dark:text-emerald-400"
              >
                <span className="inline-block size-1.5 animate-pulse rounded-full bg-emerald-500" />
                Win
              </Badge>
            );
          }
          if (st === "lost") {
            return (
              <Badge
                variant="outline"
                className="border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-bold tracking-wider text-rose-600 uppercase dark:text-rose-400"
              >
                Lost
              </Badge>
            );
          }
          if (st === "refunded" || st === "cancelled") {
            return (
              <Badge
                variant="outline"
                className="border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-bold tracking-wider text-blue-600 uppercase dark:text-blue-400"
              >
                {st}
              </Badge>
            );
          }
          return (
            <Badge
              variant="outline"
              className="border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400"
            >
              Pending
            </Badge>
          );
        },
      },
      {
        id: "result",
        header: "Result",
        cell: ({ row }) => {
          const { resultId, result } = row.original;
          if (!resultId && !result) {
            return (
              <span className="block text-center text-muted-foreground">—</span>
            );
          }
          const outcome = formatResultString(result);
          if (resultId) {
            return (
              <Link
                href={`/admin/results/${encodeURIComponent(resultId)}`}
                className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary hover:bg-primary/20"
              >
                <span>{outcome}</span>
                <IconExternalLink className="size-3 opacity-60" />
              </Link>
            );
          }
          return (
            <span className="font-mono text-xs font-semibold text-foreground">
              {outcome}
            </span>
          );
        },
        enableSorting: false,
      },
      {
        id: "result_time",
        header: "Result Time",
        cell: ({ row }) => {
          const result = row.original.result;
          const timeStr = result?.fullResultAt || result?.halfResultAt;
          if (!timeStr) {
            return (
              <span className="block text-center text-muted-foreground">—</span>
            );
          }
          return (
            <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
              {dateTimeFormatter.format(new Date(timeStr))}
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
            title="Placed At"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
            {dateTimeFormatter.format(new Date(row.original.createdAt))}
          </span>
        ),
        sortDescFirst: true,
      },
      {
        id: "actions",
        header: () => <span>Actions</span>,
        cell: ({ row }) => (
          <BidRowActions
            bet={row.original}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
    ],
    [onEdit, onDelete, page, limit],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: bets,
    columns,
    state: { sorting, rowPinning, columnVisibility },
    enableRowPinning: true,
    enableColumnPinning: true,
    manualSorting: true,
    enableSortingRemoval: false,
    onRowPinningChange: setRowPinning,
    onSortingChange: handleSortingChange,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: coreRowModel,
    getRowId,
  });

  return (
    <AdvanceDataTable
      table={table}
      isLoading={isLoading}
      emptyTitle="No bets found"
      emptyDescription="No bets match your current filter parameters or date selection."
      topPagination={topPagination}
      tableControls={<TableViewOptions table={table} />}
    />
  );
}
