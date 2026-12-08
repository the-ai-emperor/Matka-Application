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
import { DeclareResultCardsMobile } from "./declare-result-cards-mobile";
import { getDeclareResultColumns } from "./declare-result-columns";

const coreRowModel = getCoreRowModel<PreviewEvaluatedBet>();
const sortedRowModel = getSortedRowModel<PreviewEvaluatedBet>();
const getRowId = (row: PreviewEvaluatedBet) => row.id;

export interface DeclareResultTableProps {
  items: PreviewEvaluatedBet[];
  totalItems: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onEdit: (bet: PreviewEvaluatedBet) => void;
  onDelete?: (bet: PreviewEvaluatedBet) => void;
}

export function DeclareResultTable({
  items,
  totalItems,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
}: DeclareResultTableProps) {
  "use no memo";

  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "stake", desc: true },
  ]);

  const columns = React.useMemo(
    () => getDeclareResultColumns({ onEdit, onDelete, page, limit }),
    [onEdit, onDelete, page, limit],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: items,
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

  const topPaginationControl = React.useMemo(
    () => (
      <DataTablePagination
        position="top"
        currentPage={page}
        totalItems={totalItems}
        itemsPerPage={limit}
        onPageChange={onPageChange}
        onItemsPerPageChange={onLimitChange}
        showPageSizeSelector={true}
        itemLabel="bets"
      />
    ),
    [page, totalItems, limit, onPageChange, onLimitChange],
  );

  const bottomPaginationControl = React.useMemo(
    () => (
      <DataTablePagination
        position="bottom"
        currentPage={page}
        totalItems={totalItems}
        itemsPerPage={limit}
        onPageChange={onPageChange}
        onItemsPerPageChange={onLimitChange}
        showPageSizeSelector={true}
        itemLabel="bets"
      />
    ),
    [page, totalItems, limit, onPageChange, onLimitChange],
  );

  return (
    <div className="space-y-3">
      <div className="block space-y-2.5 sm:hidden">
        {totalItems > 0 && <div className="w-full">{topPaginationControl}</div>}
        {items.length === 0 ? (
          <div className="rounded-xl border border-border/70 bg-card p-8 text-center text-xs text-muted-foreground">
            No bets match your current filter or search criteria.
          </div>
        ) : (
          <>
            <DeclareResultCardsMobile
              items={items}
              onEdit={onEdit}
            />
            {totalItems > 0 && (
              <div className="w-full pt-1">{bottomPaginationControl}</div>
            )}
          </>
        )}
      </div>

      <div className="hidden space-y-2.5 sm:block">
        <AdvanceDataTable
          table={table}
          emptyTitle="No bets found"
          emptyDescription="No bets match your current filter or search criteria."
          topPagination={topPaginationControl}
          tableControls={<TableViewOptions table={table} />}
        />
        {totalItems > 0 && bottomPaginationControl}
      </div>
    </div>
  );
}
