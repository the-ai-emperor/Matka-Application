"use client";

import { flexRender, type Row } from "@tanstack/react-table";
import { cn } from "@repo/ui/lib/utils";
import { getCommonPinningStyles } from "./pinning-styles";

export interface TableRowProps<TData> {
  row: Row<TData>;
  isPinned: boolean;
  cellCls: string;
}

export function TableRow<TData>({
  row,
  isPinned,
  cellCls,
}: TableRowProps<TData>) {
  "use no memo";

  const orderedCells = [
    ...row.getLeftVisibleCells(),
    ...row.getCenterVisibleCells(),
    ...row.getRightVisibleCells(),
  ];

  return (
    <tr
      className={cn(
        "group transition-colors hover:bg-muted/40",
        isPinned &&
          "sticky top-[37px] z-10 bg-primary/5 backdrop-blur-md hover:bg-primary/10",
      )}
    >
      {orderedCells.map((cell) => {
        const isColPinned = cell.column.getIsPinned
          ? cell.column.getIsPinned()
          : false;
        const pinStyles = getCommonPinningStyles(cell.column);
        const width =
          cell.column.getSize() !== 150 ? cell.column.getSize() : undefined;

        return (
          <td
            key={cell.id}
            style={{ ...pinStyles, width, minWidth: width }}
            className={cn(
              cellCls,
              "border-b border-border/50 align-middle whitespace-nowrap",
              isPinned && "border-b-2 border-primary/40 bg-card",
              isColPinned &&
                "sticky z-10 border-r border-border/70 bg-card shadow-2xs",
              isPinned && isColPinned && "z-20 bg-card",
            )}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        );
      })}
    </tr>
  );
}
