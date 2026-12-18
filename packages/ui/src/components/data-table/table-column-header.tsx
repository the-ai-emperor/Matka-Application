"use client";

import * as React from "react";
import type { Column } from "@tanstack/react-table";
import {
  IconArrowDown,
  IconArrowUp,
  IconArrowsSort,
  IconPin,
  IconPinned,
} from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

export interface TableColumnHeaderProps<
  TData,
  TValue,
> extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
}

export function TableColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: TableColumnHeaderProps<TData, TValue>) {
  "use no memo";

  const isPinned = column.getIsPinned ? column.getIsPinned() : false;
  const canPin = column.getCanPin ? column.getCanPin() : true;
  const canSort = column.getCanSort();
  const isSorted = column.getIsSorted();

  const handleTogglePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (column.pin) {
      column.pin(isPinned ? false : "left");
    }
  };

  return (
    <div
      onClick={canSort ? column.getToggleSortingHandler() : undefined}
      className={cn(
        "group flex select-none items-center gap-1.5 text-xs font-semibold transition-colors",
        canSort ? "cursor-pointer hover:text-foreground" : "cursor-default",
        isSorted ? "font-bold text-primary" : "text-muted-foreground",
        className,
      )}
      title={canSort ? `Sort by ${title}` : undefined}
    >
      <span className="truncate">{title}</span>

      {canSort ? (
        <span className="flex size-3.5 shrink-0 items-center justify-center">
          {isSorted === "desc" ? (
            <IconArrowDown className="size-3 text-primary" />
          ) : isSorted === "asc" ? (
            <IconArrowUp className="size-3 text-primary" />
          ) : (
            <IconArrowsSort className="size-3 opacity-30 transition-opacity group-hover:opacity-80" />
          )}
        </span>
      ) : null}

      {canPin ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleTogglePin}
          className={cn(
            "size-5 shrink-0 p-0 transition-all",
            isPinned
              ? "text-primary opacity-100 hover:text-primary/80"
              : "text-muted-foreground opacity-40 hover:text-foreground hover:opacity-100",
          )}
          title={isPinned ? "Unfreeze column" : "Freeze column"}
          aria-label={isPinned ? "Unfreeze column" : "Freeze column"}
        >
          {isPinned ? (
            <IconPinned className="size-3 text-primary" />
          ) : (
            <IconPin className="size-3" />
          )}
        </Button>
      ) : null}
    </div>
  );
}
