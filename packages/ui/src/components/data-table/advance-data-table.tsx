"use client";

import * as React from "react";
import { flexRender, type Table as TanStackTable } from "@tanstack/react-table";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";
import { getCommonPinningStyles } from "./pinning-styles";
import { TableRow } from "./table-row";
import {
  DENSITY_CELL_CLASSES,
  DENSITY_HEADER_CLASSES,
  DENSITY_ROW_CLASSES,
  useTableDensity,
} from "./use-table-density";

export interface AdvanceDataTableProps<TData> {
  table: TanStackTable<TData>;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  topPagination?: React.ReactNode;
  tableControls?: React.ReactNode;
  className?: string;
  containerClassName?: string;
  scrollContainerClassName?: string;
}

export function AdvanceDataTable<TData>({
  table,
  isLoading = false,
  emptyTitle = "No records found",
  emptyDescription,
  topPagination,
  tableControls,
  className,
  containerClassName,
  scrollContainerClassName,
}: AdvanceDataTableProps<TData>) {
  "use no memo";

  const { density } = useTableDensity();
  const cellCls = DENSITY_CELL_CLASSES[density];
  const headerCls = DENSITY_HEADER_CLASSES[density];
  const rowCls = DENSITY_ROW_CLASSES[density];

  const topRows = table.getTopRows();
  const centerRows = table.getCenterRows();
  const totalRows = topRows.length + centerRows.length;
  const colSpan = table.getVisibleLeafColumns().length || 1;

  const renderedTopControls = React.useMemo(() => {
    if (!topPagination && !tableControls) return null;
    if (React.isValidElement(topPagination)) {
      return React.cloneElement(
        topPagination as React.ReactElement<{
          tableControls?: React.ReactNode;
        }>,
        {
          tableControls:
            tableControls ||
            (topPagination.props as { tableControls?: React.ReactNode })
              ?.tableControls,
        },
      );
    }
    return (
      <div className="flex w-full flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <div className="w-full sm:flex-1">{topPagination}</div>
        {tableControls ? (
          <div className="flex shrink-0 items-center gap-2">
            {tableControls}
          </div>
        ) : null}
      </div>
    );
  }, [topPagination, tableControls]);

  const headerGroups = table.getHeaderGroups();

  return (
    <div className={cn("w-full space-y-2.5", className)}>
      {renderedTopControls ? (
        <div className="w-full">{renderedTopControls}</div>
      ) : null}

      <div
        className={cn(
          "w-full overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs",
          containerClassName,
        )}
      >
        <div
          data-table-container
          className={cn(
            "table-container max-h-[calc(100vh-280px)] min-h-[300px] w-full overflow-auto",
            scrollContainerClassName,
          )}
        >
          <table
            className={cn(
              "w-full border-separate border-spacing-0 caption-bottom",
              rowCls,
            )}
          >
            <thead className="sticky top-0 z-20 rounded-t-xl bg-card">
              {headerGroups.map((headerGroup) => {
                const leftHeaders = headerGroup.headers.filter(
                  (h) => h.column.getIsPinned?.() === "left",
                );
                const centerHeaders = headerGroup.headers.filter(
                  (h) => !h.column.getIsPinned?.(),
                );
                const rightHeaders = headerGroup.headers.filter(
                  (h) => h.column.getIsPinned?.() === "right",
                );
                const orderedHeaders = [
                  ...leftHeaders,
                  ...centerHeaders,
                  ...rightHeaders,
                ];

                return (
                  <tr key={headerGroup.id}>
                    {orderedHeaders.map((header) => {
                      const isColPinned = header.column.getIsPinned
                        ? header.column.getIsPinned()
                        : false;
                      const pinStyles = getCommonPinningStyles(header.column);
                      const width =
                        header.getSize() !== 150 ? header.getSize() : undefined;

                      return (
                        <th
                          key={header.id}
                          style={{ ...pinStyles, width, minWidth: width }}
                          className={cn(
                            headerCls,
                            "border-b border-border text-left font-semibold whitespace-nowrap text-muted-foreground shadow-2xs first:rounded-tl-xl last:rounded-tr-xl",
                            isColPinned
                              ? "sticky top-0 z-30 border-r border-border/80 bg-card shadow-xs"
                              : "sticky top-0 z-20 bg-card/95 backdrop-blur-md",
                          )}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                        </th>
                      );
                    })}
                  </tr>
                );
              })}
            </thead>

            <tbody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, rowIndex) => (
                  <tr
                    key={`table-skeleton-${rowIndex}`}
                    className="h-12"
                  >
                    {Array.from({ length: colSpan }).map((__, colIndex) => (
                      <td
                        key={colIndex}
                        className={cn(
                          cellCls,
                          "border-b border-border/30",
                          rowIndex === 5 && "border-b-0",
                        )}
                      >
                        <Skeleton
                          className={cn(
                            "h-4 rounded",
                            colIndex === 0
                              ? "w-28 sm:w-36"
                              : colIndex === colSpan - 1
                                ? "ml-auto w-16"
                                : "w-20 sm:w-24",
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : totalRows === 0 ? (
                <tr>
                  <td
                    colSpan={colSpan}
                    className="h-44 p-6 text-center"
                  >
                    <p className="text-sm font-semibold text-foreground">
                      {emptyTitle}
                    </p>
                    {emptyDescription ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {emptyDescription}
                      </p>
                    ) : null}
                  </td>
                </tr>
              ) : (
                <>
                  {topRows.map((row) => (
                    <TableRow
                      key={row.id}
                      row={row}
                      isPinned
                      cellCls={cellCls}
                    />
                  ))}
                  {centerRows.map((row) => (
                    <TableRow
                      key={row.id}
                      row={row}
                      isPinned={false}
                      cellCls={cellCls}
                    />
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
