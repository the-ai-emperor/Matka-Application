"use client";

import { IconRotate } from "@tabler/icons-react";
import { cn } from "@repo/ui/lib/utils";

export interface GameQuickFiltersProps {
  onSelectOdd: () => void;
  onSelectEven: () => void;
  onSelectAll: () => void;
  onClear?: () => void;
  onSelectDoublets?: () => void;
  disabled?: boolean;
}

export function GameQuickFilters({
  onSelectOdd,
  onSelectEven,
  onSelectAll,
  onClear,
  onSelectDoublets,
  disabled = false,
}: GameQuickFiltersProps) {
  const btnClass = cn(
    "cursor-pointer rounded-lg border border-border/60 bg-muted/50 px-2.5 py-1 text-xs font-semibold text-foreground transition-all select-none",
    "hover:border-primary/40 hover:bg-primary/10 hover:text-primary active:scale-95 disabled:opacity-50",
  );

  return (
    <div className="flex flex-wrap items-center justify-evenly gap-1.5 rounded-xl border border-border/70 bg-card p-2 shadow-xs">
      <button
        type="button"
        disabled={disabled}
        onClick={onSelectOdd}
        className={btnClass}
      >
        Odd
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={onSelectEven}
        className={btnClass}
      >
        Even
      </button>

      {onSelectDoublets && (
        <button
          type="button"
          disabled={disabled}
          onClick={onSelectDoublets}
          className={btnClass}
        >
          Doublets
        </button>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={onSelectAll}
        className={btnClass}
      >
        All
      </button>

      {onClear && (
        <button
          type="button"
          disabled={disabled}
          onClick={onClear}
          className="flex cursor-pointer items-center gap-1 rounded-lg border border-border/60 bg-muted/50 px-2 py-1 text-xs font-semibold text-muted-foreground transition-all select-none hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive active:scale-95 disabled:opacity-50"
        >
          <IconRotate className="size-3" />
          <span>Clear</span>
        </button>
      )}
    </div>
  );
}
