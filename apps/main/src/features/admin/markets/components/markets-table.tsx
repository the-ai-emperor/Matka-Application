"use client";

import * as React from "react";
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type RowPinningState,
  type SortingState,
} from "@tanstack/react-table";
import type {
  Market,
  MarketHoliday,
  MarketResultSummary,
} from "@repo/markets/types";
import {
  AdvanceDataTable,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { MarketsFilterBar } from "./markets-filter-bar";
import { createMarketsColumns } from "./markets-table-columns";

const coreRowModel = getCoreRowModel<Market>();
const sortedRowModel = getSortedRowModel<Market>();
const getRowId = (row: Market) => row.id;

export interface MarketsTableProps {
  markets: Market[];
  holidays: MarketHoliday[];
  resultsMap?: Record<string, MarketResultSummary>;
  isLoading?: boolean;
  onToggleActive: (id: string, isActive: boolean) => void;
  onToggleHoliday: (id: string, isHoliday: boolean) => void;
  onEdit: (m: Market) => void;
  onDelete: (m: Market) => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  statusFilter?: string;
  onStatusChange?: (val: string) => void;
}

export function MarketsTable({
  markets,
  holidays,
  resultsMap,
  isLoading = false,
  onToggleActive,
  onToggleHoliday,
  onEdit,
  onDelete,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
}: MarketsTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "openingTime", desc: false },
  ]);

  const columns = React.useMemo(
    () =>
      createMarketsColumns({
        holidays,
        resultsMap,
        onToggleActive,
        onToggleHoliday,
        onEdit,
        onDelete,
      }),
    [holidays, resultsMap, onToggleActive, onToggleHoliday, onEdit, onDelete],
  );

  const table = useReactTable({
    data: markets,
    columns,
    state: { sorting, rowPinning },
    enableRowPinning: true,
    enableColumnPinning: true,
    onRowPinningChange: setRowPinning,
    onSortingChange: setSorting,
    getCoreRowModel: coreRowModel,
    getSortedRowModel: sortedRowModel,
    getRowId,
  });

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col space-y-2.5">
      {searchQuery !== undefined &&
      onSearchChange &&
      statusFilter !== undefined &&
      onStatusChange ? (
        <MarketsFilterBar
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          statusFilter={statusFilter}
          onStatusChange={onStatusChange}
          columnSelector={<TableViewOptions table={table} />}
        />
      ) : null}

      <AdvanceDataTable
        table={table}
        isLoading={isLoading}
        emptyTitle="No markets found"
        emptyDescription="No markets match your active search or filters."
        containerClassName="flex-1 min-h-0 flex flex-col"
        scrollContainerClassName="flex-1 h-[calc(100vh-210px)] max-h-[calc(100vh-210px)] overflow-auto"
      />
    </div>
  );
}
