"use client";

import * as React from "react";
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { IconChartBar, IconDice5, IconLoader2 } from "@tabler/icons-react";
import type { GameTurnoverItem } from "@repo/markets/types";
import { formatRupees } from "@repo/transactions/utils";
import {
  AdvanceDataTable,
  TableColumnHeader,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/ui/card";

export interface AdminBidsGameTurnoverProps {
  items: GameTurnoverItem[];
  isLoading?: boolean;
}

const coreRowModel = getCoreRowModel<GameTurnoverItem>();
const getRowId = (row: GameTurnoverItem) => row.gameType;

export function AdminBidsGameTurnover({
  items,
  isLoading = false,
}: AdminBidsGameTurnoverProps) {
  "use no memo";

  const totalVolume = React.useMemo(
    () => items.reduce((acc, item) => acc + item.totalAmount, 0),
    [items],
  );
  const totalBids = React.useMemo(
    () => items.reduce((acc, item) => acc + item.bidsCount, 0),
    [items],
  );

  const columns = React.useMemo<ColumnDef<GameTurnoverItem>[]>(
    () => [
      {
        id: "record_no",
        header: "#",
        cell: ({ row }) => (
          <span className="block w-6 text-center font-mono text-xs text-muted-foreground">
            {row.index + 1}
          </span>
        ),
        enableSorting: false,
        size: 40,
      },
      {
        id: "gameName",
        accessorKey: "gameName",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Game Type"
          />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-bold text-foreground capitalize">
            {row.original.gameName}
          </span>
        ),
      },
      {
        id: "bidsCount",
        accessorKey: "bidsCount",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Bids Placed"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium text-foreground">
            {row.original.bidsCount.toLocaleString("en-IN")}{" "}
            {row.original.bidsCount === 1 ? "bid" : "bids"}
          </span>
        ),
      },
      {
        id: "totalAmount",
        accessorKey: "totalAmount",
        header: ({ column }) => (
          <TableColumnHeader
            column={column}
            title="Turnover Volume"
          />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-bold text-foreground">
            {formatRupees(row.original.totalAmount)}
          </span>
        ),
      },
      {
        id: "share",
        header: "Market Share",
        cell: ({ row }) => {
          const sharePercent =
            totalVolume > 0
              ? ((row.original.totalAmount / totalVolume) * 100).toFixed(1)
              : "0.0";
          return (
            <div className="flex min-w-[120px] items-center gap-2.5">
              <span className="w-12 text-right font-mono text-xs font-bold text-foreground">
                {sharePercent}%
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(2, Number(sharePercent)))}%`,
                  }}
                />
              </div>
            </div>
          );
        },
        enableSorting: false,
      },
    ],
    [totalVolume],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: coreRowModel,
    getRowId,
  });

  return (
    <Card className="overflow-hidden border-border/70 shadow-2xs">
      <CardHeader className="flex flex-col justify-between gap-2 border-b border-border/40 pb-3 sm:flex-row sm:items-center">
        <div>
          <CardTitle className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
            <IconChartBar className="size-4 text-primary" /> Game Turnover &amp;
            Volume Breakdown
          </CardTitle>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
          <span>
            Total Bids:{" "}
            <strong className="text-foreground">
              {totalBids.toLocaleString("en-IN")}
            </strong>
          </span>
          <span>•</span>
          <span>
            Volume:{" "}
            <strong className="text-foreground">
              {formatRupees(totalVolume)}
            </strong>
          </span>
        </div>
      </CardHeader>

      <div className="p-3">
        {isLoading && items.length === 0 ? (
          <div className="flex items-center justify-center gap-2 p-6 text-xs text-muted-foreground">
            <IconLoader2 className="size-4 animate-spin text-primary" />
            <span>Loading game volume metrics...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="space-y-1 p-8 text-center text-xs text-muted-foreground">
            <IconDice5 className="mx-auto mb-1 size-6 text-muted-foreground opacity-50" />
            <p>No game bidding activity recorded for the selected period.</p>
          </div>
        ) : (
          <AdvanceDataTable
            table={table}
            emptyTitle="No game turnover data"
            emptyDescription="No bets found for this date range."
            tableControls={<TableViewOptions table={table} />}
          />
        )}
      </div>
    </Card>
  );
}

