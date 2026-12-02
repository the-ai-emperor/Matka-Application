"use client";

import type { Row } from "@tanstack/react-table";
import { IconPin, IconPinnedOff } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

export interface RowPinButtonProps<TData> {
  row: Row<TData>;
  className?: string;
}

export function RowPinButton<TData>({
  row,
  className,
}: RowPinButtonProps<TData>) {
  const isPinned = row.getIsPinned();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      onClick={(e) => {
        e.stopPropagation();
        row.pin(isPinned ? false : "top");
      }}
      className={cn(
        "rounded transition-colors",
        isPinned
          ? "bg-primary/10 text-primary hover:bg-primary/20"
          : "text-muted-foreground/40 hover:bg-muted hover:text-foreground",
        className,
      )}
      title={isPinned ? "Unpin row from top" : "Pin row to top"}
      aria-label={isPinned ? "Unpin row from top" : "Pin row to top"}
    >
      {isPinned ? (
        <IconPinnedOff className="size-3.5" />
      ) : (
        <IconPin className="size-3.5" />
      )}
    </Button>
  );
}

