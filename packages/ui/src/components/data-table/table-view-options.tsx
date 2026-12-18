"use client";

import * as React from "react";
import type { Table } from "@tanstack/react-table";
import { IconAdjustmentsHorizontal, IconCheck } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

export interface TableViewOptionsProps<TData> {
  table: Table<TData>;
}

function getColumnLabel(column: {
  columnDef: { header?: unknown; meta?: unknown };
  id: string;
}): string {
  if (typeof column.columnDef.header === "string") {
    return column.columnDef.header;
  }
  const meta = column.columnDef.meta as { title?: string } | undefined;
  if (meta?.title) {
    return meta.title;
  }
  const cleanId = column.id.replace(/_/g, " ");
  return cleanId.charAt(0).toUpperCase() + cleanId.slice(1);
}

export function TableViewOptions<TData>({
  table,
}: TableViewOptionsProps<TData>) {
  "use no memo";

  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.id !== "pin");

  if (columns.length === 0) return null;

  const handleShowAll = () => {
    table.setColumnVisibility({});
  };

  const handleHideAll = () => {
    const next: Record<string, boolean> = {};
    for (const col of columns) {
      next[col.id] = false;
    }
    table.setColumnVisibility(next);
  };

  return (
    <div
      className="relative inline-block"
      ref={containerRef}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-8 gap-1.5 px-2.5 text-xs shadow-2xs"
        title="Toggle visible columns"
      >
        <IconAdjustmentsHorizontal className="size-3.5 text-muted-foreground" />
        <span className="hidden sm:inline">Columns</span>
      </Button>

      {isOpen ? (
        <div className="absolute top-full right-0 z-50 mt-1.5 max-h-80 w-56 space-y-1 overflow-y-auto rounded-lg border border-border bg-card p-2 shadow-lg">
          <div className="flex items-center justify-between border-b border-border/50 px-1 pb-1.5">
            <span className="text-[11px] font-bold text-muted-foreground uppercase">
              All Columns ({columns.length})
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="link"
                size="xs"
                onClick={handleShowAll}
                className="h-auto px-1 py-0 text-[10px] font-semibold"
              >
                Show All
              </Button>
              <span className="text-[10px] text-muted-foreground">•</span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleHideAll}
                className="h-auto px-1 py-0 text-[10px] font-semibold text-muted-foreground hover:text-foreground"
              >
                Hide All
              </Button>
            </div>
          </div>

          <div className="space-y-0.5 pt-1">
            {columns.map((column) => {
              const isVisible = column.getIsVisible();
              const label = getColumnLabel(column);

              return (
                <Button
                  key={column.id}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => column.toggleVisibility(!isVisible)}
                  className="h-auto w-full justify-start gap-2 rounded px-2 py-1.5 text-left text-xs font-normal"
                >
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                      isVisible
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/80 bg-background",
                    )}
                  >
                    {isVisible ? (
                      <IconCheck className="size-3 stroke-[2.5]" />
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "truncate text-xs",
                      isVisible
                        ? "font-medium text-foreground"
                        : "text-muted-foreground line-through",
                    )}
                    title={label}
                  >
                    {label}
                  </span>
                </Button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
