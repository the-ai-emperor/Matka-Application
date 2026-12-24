"use client";

import * as React from "react";
import Link from "next/link";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowPinningState,
  type SortingState,
} from "@tanstack/react-table";
import { IconClock, IconExternalLink, IconTrophy } from "@tabler/icons-react";
import type {
  Market,
  MarketDailyStatItem,
  MarketResult,
  ResultStatus,
} from "@repo/markets/types";
import {
  computeResultStatus,
  formatResultString,
  formatTimeTo12Hour,
} from "@repo/markets/utils";
import {
  AdvanceDataTable,
  DataTablePagination,
  RowPinButton,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";

function parseTimeToSeconds(timeStr?: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.split(":").map(Number);
  return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
}

const coreRowModel = getCoreRowModel<Market>();
const sortedRowModel = getSortedRowModel<Market>();
const paginationRowModel = getPaginationRowModel<Market>();
const getRowId = (row: Market) => row.id;

function getStatusBadge(status: ResultStatus) {
  if (status === "full") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
        <IconTrophy className="size-3 shrink-0 text-emerald-400" />
        <span>Full Declared</span>
      </span>
    );
  }
  if (status === "half") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-400">
        <IconTrophy className="size-3 shrink-0 text-amber-400" />
        <span>Half Declared</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-400">
      <IconTrophy className="size-3 shrink-0 text-rose-400" />
      <span>Not Declared</span>
    </span>
  );
}

export interface ResultsMarketTableProps {
  markets: Market[];
  resultsMap: Record<string, MarketResult>;
  statsMap: Record<string, MarketDailyStatItem>;
  isLoading?: boolean;
}

export function ResultsMarketTable({
  markets,
  resultsMap,
  statsMap,
  isLoading = false,
}: ResultsMarketTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "openingTime", desc: false },
  ]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 25,
  });

  React.useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, [markets.length]);

  const columns = React.useMemo<ColumnDef<Market>[]>(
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
            {pagination.pageIndex * pagination.pageSize + row.index + 1}
          </span>
        ),
        enableSorting: false,
        size: 44,
      },
      {
        id: "result_id",
        header: "Result ID",
        cell: ({ row }) => {
          const res = resultsMap[row.original.id];
          if (!res?.id) {
            return (
              <span className="font-mono text-xs text-muted-foreground">—</span>
            );
          }
          return (
            <Link
              href={`/results/detail?id=${encodeURIComponent(res.id)}`}
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary hover:underline"
            >
              <span>{res.id.slice(0, 8)}</span>
              <IconExternalLink className="size-3 shrink-0 opacity-60" />
            </Link>
          );
        },
        enableSorting: false,
      },
      {
        id: "name",
        accessorKey: "name",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Market Name"
          />
        ),
        cell: ({ row }) => (
          <Link
            href={`/markets/detail?id=${encodeURIComponent(row.original.id)}`}
            className="inline-flex items-center gap-1.5 text-left text-xs font-bold text-primary hover:underline"
          >
            <span>{row.original.name}</span>
            <IconExternalLink className="size-3 shrink-0 opacity-60" />
          </Link>
        ),
      },
      {
        id: "openingTime",
        accessorKey: "openingTime",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Opens At"
          />
        ),
        sortingFn: (rowA, rowB) => {
          const secA = parseTimeToSeconds(rowA.original.openingTime);
          const secB = parseTimeToSeconds(rowB.original.openingTime);
          if (secA !== secB) return secA - secB;
          return rowA.original.name.localeCompare(rowB.original.name);
        },
        cell: ({ row }) => (
          <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
            <IconClock className="size-3 shrink-0 text-primary" />
            {formatTimeTo12Hour(row.original.openingTime)}
          </span>
        ),
      },
      {
        id: "closingTime",
        accessorKey: "closingTime",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Closes At"
          />
        ),
        sortingFn: (rowA, rowB) => {
          const secA = parseTimeToSeconds(rowA.original.closingTime);
          const secB = parseTimeToSeconds(rowB.original.closingTime);
          if (secA !== secB) return secA - secB;
          return rowA.original.name.localeCompare(rowB.original.name);
        },
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {formatTimeTo12Hour(row.original.closingTime)}
          </span>
        ),
      },
      {
        id: "status",
        accessorFn: (row) => computeResultStatus(resultsMap[row.id]),
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Declaration Status"
          />
        ),
        cell: ({ row }) =>
          getStatusBadge(computeResultStatus(resultsMap[row.original.id])),
      },
      {
        id: "outcome",
        accessorFn: (row) => formatResultString(resultsMap[row.id]),
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Result Outcome"
          />
        ),
        cell: ({ row }) => (
          <span className="rounded border border-border/70 bg-muted/60 px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-foreground">
            {formatResultString(resultsMap[row.original.id])}
          </span>
        ),
      },
      {
        id: "total_bets",
        accessorFn: (row) => statsMap[row.id]?.betsCount || 0,
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Total Bets"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-foreground">
            {statsMap[row.original.id]?.betsCount || 0}
          </span>
        ),
      },
      {
        id: "inflow",
        accessorFn: (row) => statsMap[row.id]?.inflow || 0,
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Inflow"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-foreground">
            ₹{(statsMap[row.original.id]?.inflow || 0).toLocaleString("en-IN")}
          </span>
        ),
      },
      {
        id: "payout",
        accessorFn: (row) => statsMap[row.id]?.payout || 0,
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Payout"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-purple-400">
            ₹{(statsMap[row.original.id]?.payout || 0).toLocaleString("en-IN")}
          </span>
        ),
      },
      {
        id: "netMargin",
        accessorFn: (row) =>
          (statsMap[row.id]?.inflow || 0) - (statsMap[row.id]?.payout || 0),
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Net Margin"
          />
        ),
        cell: ({ row }) => {
          const diff =
            (statsMap[row.original.id]?.inflow || 0) -
            (statsMap[row.original.id]?.payout || 0);
          return (
            <span
              className={`font-mono text-xs font-bold ${
                diff >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {diff >= 0 ? "+" : "-"}₹{Math.abs(diff).toLocaleString("en-IN")}
            </span>
          );
        },
      },
    ],
    [resultsMap, statsMap, pagination.pageIndex, pagination.pageSize],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: markets,
    columns,
    state: { sorting, rowPinning, pagination },
    enableRowPinning: true,
    enableColumnPinning: true,
    enableSortingRemoval: false,
    onRowPinningChange: setRowPinning,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: coreRowModel,
    getSortedRowModel: sortedRowModel,
    getPaginationRowModel: paginationRowModel,
    getRowId,
  });

  const paginationControl = React.useMemo(
    () => (
      <DataTablePagination
        position="top"
        currentPage={pagination.pageIndex + 1}
        totalItems={markets.length}
        itemsPerPage={pagination.pageSize}
        onPageChange={(p) =>
          setPagination((prev) => ({ ...prev, pageIndex: p - 1 }))
        }
        onItemsPerPageChange={(sz) =>
          setPagination({ pageIndex: 0, pageSize: sz })
        }
        pageSizeOptions={[10, 25, 50, 100]}
        showPageSizeSelector={true}
        itemLabel="markets"
      />
    ),
    [pagination.pageIndex, pagination.pageSize, markets.length],
  );

  return (
    <AdvanceDataTable
      table={table}
      isLoading={isLoading}
      emptyTitle="No market outcomes found"
      emptyDescription="No markets match your current filters or date."
      topPagination={paginationControl}
      tableControls={<TableViewOptions table={table} />}
    />
  );
}
