"use client";

import * as React from "react";

const STORAGE_KEY = "rk_live_players_state";
const FLUCTUATION_INTERVAL_MS = 4500;

interface StoredLiveState {
  count: number;
  base: number;
}

let sharedCount: number | null = null;
let currentBase = 1000;
let currentVariance = 50;
let tickerTimer: ReturnType<typeof setInterval> | null = null;
const subscribers = new Set<() => void>();

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function calculateInitialCount(base: number, variance: number): number {
  const min = Math.max(1, base - variance);
  const max = Math.max(min + 1, base + variance);

  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredLiveState;
        if (
          parsed &&
          parsed.base === base &&
          typeof parsed.count === "number" &&
          parsed.count >= min &&
          parsed.count <= max
        ) {
          return parsed.count;
        }
      }
    } catch {
      // Ignore sessionStorage access errors
    }
  }

  const deviation = Math.floor((Math.random() * 2 - 1) * (variance * 0.4));
  return clamp(base + deviation, min, max);
}

function persistState(count: number, base: number) {
  if (typeof window !== "undefined") {
    try {
      const payload: StoredLiveState = { count, base };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }
}

function broadcastCount(nextCount: number, base: number) {
  sharedCount = nextCount;
  persistState(nextCount, base);
  subscribers.forEach((callback) => {
    try {
      callback();
    } catch {
      // Safeguard against unmounted callbacks
    }
  });
}

function stepFluctuation() {
  if (sharedCount === null) {
    sharedCount = calculateInitialCount(currentBase, currentVariance);
  }

  const min = Math.max(1, currentBase - currentVariance);
  const max = Math.max(min + 1, currentBase + currentVariance);

  const drift = (currentBase - sharedCount) * 0.18;
  const noiseMagnitude = Math.max(2, Math.round(currentVariance * 0.2));
  const noise = (Math.random() * 2 - 1) * noiseMagnitude;

  const delta = Math.round(drift + noise);
  const next = clamp(sharedCount + delta, min, max);

  broadcastCount(next, currentBase);
}

function ensureTickerRunning() {
  if (!tickerTimer && subscribers.size > 0) {
    tickerTimer = setInterval(stepFluctuation, FLUCTUATION_INTERVAL_MS);
  }
}

function stopTickerIfIdle() {
  if (subscribers.size === 0 && tickerTimer) {
    clearInterval(tickerTimer);
    tickerTimer = null;
  }
}

function syncBaseAndVariance(base: number, variance: number) {
  const baseChanged = currentBase !== base;
  const varianceChanged = currentVariance !== variance;

  currentBase = base;
  currentVariance = variance;

  const min = Math.max(1, base - variance);
  const max = Math.max(min + 1, base + variance);

  if (
    sharedCount === null ||
    baseChanged ||
    varianceChanged ||
    sharedCount < min ||
    sharedCount > max
  ) {
    const nextCount = calculateInitialCount(base, variance);
    broadcastCount(nextCount, base);
  }
}

function subscribe(callback: () => void) {
  subscribers.add(callback);
  ensureTickerRunning();

  return () => {
    subscribers.delete(callback);
    stopTickerIfIdle();
  };
}

function getSnapshot(): number {
  return sharedCount ?? currentBase;
}

export function useLiveUsersCount(
  configuredBase = 1000,
  configuredVariance = 50,
) {
  const baseCount = Math.max(1, configuredBase);
  const variance = Math.max(1, configuredVariance);

  React.useEffect(() => {
    syncBaseAndVariance(baseCount, variance);
  }, [baseCount, variance]);

  const getServerSnapshot = React.useCallback(() => baseCount, [baseCount]);

  const count = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const formatted = React.useMemo(() => {
    return count.toLocaleString("en-IN");
  }, [count]);

  return {
    count,
    formatted,
    baseCount,
    variance,
  };
}

