"use client";

import * as React from "react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/ui/components/ui/select";
import { cn } from "@repo/ui/lib/utils";

export interface DataTablePaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (limit: number) => void;
  showPageSizeSelector?: boolean;
  pageSizeOptions?: number[];
  itemLabel?: string;
  position?: "top" | "bottom";
  className?: string;
  tableControls?: React.ReactNode;
}

export function DataTablePagination({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  showPageSizeSelector = true,
  pageSizeOptions = [10, 25, 50, 100],
  itemLabel = "records",
  position = "top",
  className,
  tableControls,
}: DataTablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(totalItems, currentPage * itemsPerPage);

  if (totalItems === 0 && !tableControls) return null;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2.5 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between",
        position === "bottom" && "pt-2",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <p className="whitespace-nowrap text-xs">
          Showing{" "}
          <span className="font-semibold text-foreground">{startItem}</span>-
          <span className="font-semibold text-foreground">{endItem}</span> of{" "}
          <span className="font-semibold text-foreground">{totalItems}</span>{" "}
          {itemLabel}
        </p>

        {showPageSizeSelector && onItemsPerPageChange ? (
          <Select
            value={String(itemsPerPage)}
            onValueChange={(val) => {
              if (!val) return;
              onItemsPerPageChange(Number(val));
              onPageChange(1);
            }}
          >
            <SelectTrigger
              size="sm"
              className="h-8 w-28 text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {pageSizeOptions.map((sz) => (
                  <SelectItem
                    key={sz}
                    value={String(sz)}
                  >
                    {sz} / page
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        <div className="flex w-full items-center justify-center gap-1 sm:w-auto sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(1)}
            className="size-8 p-0 text-xs shadow-2xs"
            title="First Page"
          >
            <IconChevronsLeft className="size-3.5" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="h-8 gap-1 px-2 text-xs shadow-2xs"
            title="Previous Page"
          >
            <IconChevronLeft className="size-3.5" />
            <span className="text-[11px]">Prev</span>
          </Button>

          <span className="px-2 text-xs font-medium whitespace-nowrap text-foreground">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="h-8 gap-1 px-2 text-xs shadow-2xs"
            title="Next Page"
          >
            <span className="text-[11px]">Next</span>
            <IconChevronRight className="size-3.5" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(totalPages)}
            className="size-8 p-0 text-xs shadow-2xs"
            title="Last Page"
          >
            <IconChevronsRight className="size-3.5" />
          </Button>
        </div>

        {tableControls ? (
          <div className="flex shrink-0 items-center gap-1.5">
            {tableControls}
          </div>
        ) : null}
      </div>
    </div>
  );
}
