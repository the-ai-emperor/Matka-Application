"use client";

import * as React from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
  type RowPinningState,
  type SortingState,
} from "@tanstack/react-table";
import type { BonusItem } from "@repo/bonuses/types";
import {
  AdvanceDataTable,
  DataTablePagination,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { getBonusColumns } from "./admin-bonuses-columns";

const coreRowModel = getCoreRowModel<BonusItem>();
const sortedRowModel = getSortedRowModel<BonusItem>();
const paginationRowModel = getPaginationRowModel<BonusItem>();
const getRowId = (row: BonusItem) => row.id;

export interface AdminBonusesTableProps {
  items: BonusItem[];
  onEdit: (item: BonusItem) => void;
  onToggle: (item: BonusItem) => void;
  onToggleFeatured: (item: BonusItem) => void;
  onDelete: (item: BonusItem) => void;
  isLoading?: boolean;
}

export function AdminBonusesTable({
  items,
  onEdit,
  onToggle,
  onToggleFeatured,
  onDelete,
  isLoading = false,
}: AdminBonusesTableProps) {
  "use no memo";

  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "name", desc: false },
  ]);
  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 25,
  });

  const columns = React.useMemo(
    () => getBonusColumns(onEdit, onToggle, onToggleFeatured, onDelete),
    [onEdit, onToggle, onToggleFeatured, onDelete],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: items,
    columns,
    state: { sorting, rowPinning, pagination },
    enableRowPinning: true,
    onSortingChange: setSorting,
    onRowPinningChange: setRowPinning,
    onPaginationChange: setPagination,
    getCoreRowModel: coreRowModel,
    getSortedRowModel: sortedRowModel,
    getPaginationRowModel: paginationRowModel,
    getRowId,
  });

  const topPagination = React.useMemo(
    () => (
      <DataTablePagination
        position="top"
        currentPage={pagination.pageIndex + 1}
        totalItems={items.length}
        itemsPerPage={pagination.pageSize}
        onPageChange={(p) =>
          setPagination((prev) => ({ ...prev, pageIndex: p - 1 }))
        }
        onItemsPerPageChange={(sz) =>
          setPagination({ pageIndex: 0, pageSize: sz })
        }
        pageSizeOptions={[10, 25, 50, 100]}
        showPageSizeSelector={true}
        itemLabel="campaigns"
      />
    ),
    [pagination.pageIndex, pagination.pageSize, items.length],
  );

  return (
    <AdvanceDataTable
      table={table}
      isLoading={isLoading}
      emptyTitle="No Bonus Campaigns Found"
      topPagination={topPagination}
      tableControls={<TableViewOptions table={table} />}
    />
  );
}
