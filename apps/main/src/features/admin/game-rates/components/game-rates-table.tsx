"use client";

import * as React from "react";
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type RowPinningState,
  type SortingState,
} from "@tanstack/react-table";
import type { GameRate } from "@repo/markets/types";
import {
  AdvanceDataTable,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { createGameRatesColumns } from "./game-rates-table-columns";

const coreRowModel = getCoreRowModel<GameRate>();
const sortedRowModel = getSortedRowModel<GameRate>();
const getRowId = (row: GameRate) => row.id;

export interface GameRatesTableProps {
  rates: GameRate[];
  isLoading?: boolean;
  onToggleActive: (id: string, isActive: boolean) => void;
  onToggleFeatured: (id: string, isFeatured: boolean) => void;
  onEdit: (rate: GameRate) => void;
  onDelete: (rate: GameRate) => void;
  topPagination?: React.ReactNode;
}

export function GameRatesTable({
  rates,
  isLoading = false,
  onToggleActive,
  onToggleFeatured,
  onEdit,
  onDelete,
  topPagination,
}: GameRatesTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const columns = React.useMemo(
    () =>
      createGameRatesColumns({
        onToggleActive,
        onToggleFeatured,
        onEdit,
        onDelete,
      }),
    [onToggleActive, onToggleFeatured, onEdit, onDelete],
  );

  const table = useReactTable({
    data: rates,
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
    <AdvanceDataTable
      table={table}
      isLoading={isLoading}
      emptyTitle="No game rates found"
      emptyDescription="No game rates match your active filters."
      topPagination={topPagination}
      tableControls={<TableViewOptions table={table} />}
    />
  );
}
