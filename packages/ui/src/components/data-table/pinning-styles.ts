import type { Column } from "@tanstack/react-table";
import type * as React from "react";

const EMPTY_STYLES: React.CSSProperties = {};

export function getCommonPinningStyles<TData>(
  column: Column<TData, unknown>,
): React.CSSProperties {
  const isPinned = column.getIsPinned ? column.getIsPinned() : false;
  if (!isPinned) return EMPTY_STYLES;
  const isLeft = isPinned === "left";
  let offset = 0;
  try {
    offset = isLeft ? column.getStart("left") : column.getAfter("right");
    if (typeof offset !== "number" || Number.isNaN(offset)) offset = 0;
  } catch {
    offset = 0;
  }
  return {
    left: isLeft ? `${offset}px` : undefined,
    right: !isLeft ? `${offset}px` : undefined,
    position: "sticky",
  };
}

