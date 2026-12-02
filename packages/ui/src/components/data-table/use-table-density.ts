"use client";

import * as React from "react";

export type TableDensity = "small" | "medium" | "large";

const STORAGE_KEY = "table-density";
const DEFAULT_DENSITY: TableDensity = "medium";

function getLocalDensity(): TableDensity {
  if (typeof window === "undefined") return DEFAULT_DENSITY;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "small" || stored === "medium" || stored === "large") {
      return stored;
    }
  } catch {
    // localStorage unavailable
  }
  return DEFAULT_DENSITY;
}

const listeners = new Set<() => void>();
let currentDensity: TableDensity | null = null;

function getDensity(): TableDensity {
  if (currentDensity === null) currentDensity = getLocalDensity();
  return currentDensity;
}

function setDensity(density: TableDensity) {
  currentDensity = density;
  try {
    localStorage.setItem(STORAGE_KEY, density);
  } catch {
    // noop
  }
  listeners.forEach((fn) => fn());
}

export function useTableDensity(): {
  density: TableDensity;
  setDensity: (density: TableDensity) => void;
} {
  const density = React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    getDensity,
    () => DEFAULT_DENSITY,
  );
  return { density, setDensity };
}

export const DENSITY_CELL_CLASSES: Record<TableDensity, string> = {
  small: "px-2.5 py-1.5 text-[11px]",
  medium: "px-3.5 py-2.5 text-xs",
  large: "px-4 py-3.5 text-sm",
};

export const DENSITY_HEADER_CLASSES: Record<TableDensity, string> = {
  small: "px-2.5 py-1.5 text-[10px]",
  medium: "px-3.5 py-2.5 text-xs",
  large: "px-4 py-3 text-sm",
};

export const DENSITY_ROW_CLASSES: Record<TableDensity, string> = {
  small: "text-[11px]",
  medium: "text-xs",
  large: "text-sm",
};

