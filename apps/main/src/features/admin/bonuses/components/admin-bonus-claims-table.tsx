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
import { IconSearch, IconX } from "@tabler/icons-react";
import type { BonusClaimItem } from "@repo/bonuses/types";
import {
  AdvanceDataTable,
  DataTablePagination,
  TableViewOptions,
} from "@repo/ui/components/data-table";
import { Input } from "@repo/ui/components/ui/input";
import { bonusClaimsColumns } from "./admin-bonus-claims-columns";

const coreRowModel = getCoreRowModel<BonusClaimItem>();
const sortedRowModel = getSortedRowModel<BonusClaimItem>();
const paginationRowModel = getPaginationRowModel<BonusClaimItem>();
const getRowId = (row: BonusClaimItem) => row.id;

export function AdminBonusClaimsTable({
  items,
  isLoading = false,
}: {
  items: BonusClaimItem[];
  isLoading?: boolean;
}) {
  "use no memo";

  const [search, setSearch] = React.useState("");
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [rowPinning, setRowPinning] = React.useState<RowPinningState>({
    top: [],
    bottom: [],
  });
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 25,
  });

  const filteredItems = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        c.userName.toLowerCase().includes(q) ||
        c.userPhone.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q),
    );
  }, [items, search]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredItems,
    columns: bonusClaimsColumns,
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
        totalItems={filteredItems.length}
        itemsPerPage={pagination.pageSize}
        onPageChange={(p) =>
          setPagination((prev) => ({ ...prev, pageIndex: p - 1 }))
        }
        onItemsPerPageChange={(sz) =>
          setPagination({ pageIndex: 0, pageSize: sz })
        }
        pageSizeOptions={[10, 25, 50, 100]}
        showPageSizeSelector={true}
        itemLabel="claims"
      />
    ),
    [pagination.pageIndex, pagination.pageSize, filteredItems.length],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <IconSearch className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination((prev) => ({ ...prev, pageIndex: 0 }));
            }}
            placeholder="Search claims by player or phone..."
            className="h-9 bg-card pr-8 pl-9 text-xs"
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
      </div>

      <AdvanceDataTable
        table={table}
        isLoading={isLoading}
        emptyTitle="No Bonus Claims Yet"
        emptyDescription="Claims will appear here once players qualify for this campaign."
        topPagination={topPagination}
        tableControls={<TableViewOptions table={table} />}
      />
    </div>
  );
}

