"use client";

import * as React from "react";
import { IconCheck, IconTrash, IconTrophy } from "@tabler/icons-react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

export interface DeclareResultFormActionsProps {
  canDeclare: boolean;
  onOpenDeclareDialog: () => void;
  declareMode: "half" | "full" | null;
  isFullDeclared?: boolean;
  hasDeclaredResult?: boolean;
  onOpenDeleteDialog?: () => void;
  className?: string;
}

export function DeclareResultFormActions({
  canDeclare,
  onOpenDeclareDialog,
  declareMode,
  isFullDeclared,
  hasDeclaredResult,
  onOpenDeleteDialog,
  className,
}: DeclareResultFormActionsProps) {
  const label = React.useMemo(() => {
    if (isFullDeclared) return "Result Declared";
    if (declareMode === "full") return "Declare Result (Full)";
    if (declareMode === "half") return "Declare Result (Half)";
    return "Declare Result";
  }, [declareMode, isFullDeclared]);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {hasDeclaredResult && onOpenDeleteDialog && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={onOpenDeleteDialog}
          className="h-8 shrink-0 cursor-pointer gap-1.5 border border-rose-500/40 px-3 text-xs font-bold shadow-2xs"
          title="Delete current result and revert bets"
        >
          <IconTrash className="size-3.5" />
          <span>Delete Result</span>
        </Button>
      )}

      <Button
        type="button"
        variant="default"
        size="sm"
        disabled={!canDeclare}
        onClick={onOpenDeclareDialog}
        className={cn(
          "h-8 shrink-0 cursor-pointer gap-1.5 border border-primary px-3 text-xs font-bold shadow-2xs",
          isFullDeclared &&
            "cursor-default border-emerald-500/40 bg-emerald-600/20 text-emerald-500 opacity-100 hover:bg-emerald-600/20",
        )}
      >
        {isFullDeclared ? (
          <IconCheck className="size-3.5 text-emerald-500" />
        ) : (
          <IconTrophy className="size-3.5" />
        )}
        <span>{label}</span>
      </Button>
    </div>
  );
}

