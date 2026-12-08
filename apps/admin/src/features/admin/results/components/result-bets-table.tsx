"use client";

import * as React from "react";
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type RowPinningState,
  type SortingState,
} from "@tanstack/react-table";
import type { PreviewEvaluatedBet } from "@repo/markets/types";
import {
  AdvanceDataTable,
  DataTablePagination,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { getResultBetsColumns } from "./result-bets-columns";

export interface ResultBetsTableProps {
  items: PreviewEvaluatedBet[];
  totalItems: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  isLoading?: boolean;
}

const coreRowModel = getCoreRowModel<PreviewEvaluatedBet>();
const sortedRowModel = getSortedRowModel<PreviewEvaluatedBet>();
const getRowId = (row: PreviewEvaluatedBet) => row.id;

export function ResultBetsTable({
  items,
  totalItems,
  page,
  limit,
  onPageChange,
  onLimitChange,
  isLoading = false,
}: ResultBetsTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  const columns = React.useMemo(
    () => getResultBetsColumns(page - 1, limit),
    [page, limit],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: items,
    columns,
    state: { sorting, rowPinning },
    enableRowPinning: true,
    enableSortingRemoval: false,
    onRowPinningChange: setRowPinning,
    onSortingChange: setSorting,
    getCoreRowModel: coreRowModel,
    getSortedRowModel: sortedRowModel,
    getRowId,
  });

  const paginationControl = React.useMemo(
    () => (
      <DataTablePagination
        position="top"
        currentPage={page}
        totalItems={totalItems}
        itemsPerPage={limit}
        onPageChange={onPageChange}
        onItemsPerPageChange={onLimitChange}
        pageSizeOptions={[10, 25, 50, 100]}
        showPageSizeSelector={true}
        itemLabel="bets"
      />
    ),
    [page, totalItems, limit, onPageChange, onLimitChange],
  );

  return (
    <AdvanceDataTable
      table={table}
      isLoading={isLoading}
      emptyTitle="No Bets Found"
      emptyDescription="No bets match the current tab or search filter."
      topPagination={paginationControl}
      tableControls={<TableViewOptions table={table} />}
    />
  );
}
