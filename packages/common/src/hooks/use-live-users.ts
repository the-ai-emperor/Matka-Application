"use client";

import * as React from "react";
import {
  resolveLiveUsersTarget,
  type LiveUsersPrediction,
} from "@repo/settings/live-users";

const STORAGE_KEY = "rk_live_players_state_v2";
const FLUCTUATION_INTERVAL_MS = 4500;
const PREDICTION_RETRY_COOLDOWN_MS = 5 * 60 * 1000;

interface StoredLiveState {
  count: number;
  base: number;
  prediction?: LiveUsersPrediction | null;
}

let sharedCount: number | null = null;
let currentBase = 1000;
let currentVariance = 50;
let currentPrediction: LiveUsersPrediction | null = null;
let currentRefreshUrl = "/api/v1/live-users";
let lastRefreshAttemptMs = 0;
let isRefreshingPrediction = false;
let tickerTimer: ReturnType<typeof setInterval> | null = null;
const subscribers = new Set<() => void>();

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function readStoredState(): StoredLiveState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredLiveState;
    return parsed && typeof parsed.count === "number" ? parsed : null;
  } catch {
    return null;
  }
}

function persistState(
  count: number,
  base: number,
  prediction: LiveUsersPrediction | null,
) {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredLiveState = {
      count,
      base,
      prediction,
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

function calculateInitialCount(base: number, variance: number): number {
  const min = Math.max(1, base - variance);
  const max = Math.max(min + 1, base + variance);

  const stored = readStoredState();
  if (
    stored &&
    Math.abs(stored.base - base) <= Math.max(variance, 5) &&
    stored.count >= min &&
    stored.count <= max
  ) {
    return stored.count;
  }

  const deviation = Math.floor((Math.random() * 2 - 1) * (variance * 0.4));
  return clamp(base + deviation, min, max);
}

function broadcastCount(nextCount: number, base: number) {
  sharedCount = nextCount;
  persistState(nextCount, base, currentPrediction);
  subscribers.forEach((callback) => {
    try {
      callback();
    } catch {
      // Safeguard against unmounted callbacks
    }
  });
}

function maybeRefreshExpiredPrediction(nowMs: number) {
  if (
    typeof window === "undefined" ||
    !currentRefreshUrl ||
    !currentPrediction ||
    nowMs < currentPrediction.validUntilMs ||
    isRefreshingPrediction ||
    nowMs - lastRefreshAttemptMs < PREDICTION_RETRY_COOLDOWN_MS
  ) {
    return;
  }

  isRefreshingPrediction = true;
  lastRefreshAttemptMs = nowMs;

  void fetch(currentRefreshUrl, { headers: { Accept: "application/json" } })
    .then((res) => (res.ok ? res.json() : null))
    .then(
      (
        json: {
          data?: LiveUsersPrediction;
          prediction?: LiveUsersPrediction;
        } | null,
      ) => {
        const next =
          json && "data" in json && json.data
            ? json.data
            : json && "prediction" in json && json.prediction
              ? json.prediction
              : null;
        if (next && Array.isArray(next.segments) && next.segments.length > 0) {
          currentPrediction = next;
          persistState(
            sharedCount ?? currentBase,
            currentBase,
            currentPrediction,
          );
        }
      },
    )
    .catch(() => {
      // Keep running smoothly on fallback values if offline
    })
    .finally(() => {
      isRefreshingPrediction = false;
    });
}

function stepFluctuation() {
  const nowMs = Date.now();
  maybeRefreshExpiredPrediction(nowMs);

  const resolved = resolveLiveUsersTarget(
    currentPrediction,
    nowMs,
    currentBase,
    currentVariance,
  );
  const targetBase = resolved.targetBase;
  const variance = resolved.variance;

  if (sharedCount === null) {
    sharedCount = calculateInitialCount(targetBase, variance);
  }

  const min = Math.max(1, targetBase - variance);
  const max = Math.max(min + 1, targetBase + variance);

  const pullFactor = resolved.isTransitioning ? 0.35 : 0.18;
  const drift = (targetBase - sharedCount) * pullFactor;
  const noiseScale = resolved.isTransitioning ? 0.12 : 0.2;
  const noiseMagnitude = Math.max(2, Math.round(variance * noiseScale));
  const noise = (Math.random() * 2 - 1) * noiseMagnitude;

  const delta = Math.round(drift + noise);
  const next = clamp(sharedCount + delta, min, max);

  broadcastCount(next, targetBase);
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

function syncPredictionAndDefaults(
  base: number,
  variance: number,
  prediction: LiveUsersPrediction | null,
  refreshUrl: string,
) {
  currentBase = base;
  currentVariance = variance;
  currentRefreshUrl = refreshUrl;

  if (prediction && Array.isArray(prediction.segments)) {
    if (
      !currentPrediction ||
      prediction.generatedAtMs >= currentPrediction.generatedAtMs
    ) {
      currentPrediction = prediction;
    }
  } else if (!currentPrediction) {
    const stored = readStoredState();
    if (stored?.prediction && Date.now() < stored.prediction.validUntilMs) {
      currentPrediction = stored.prediction;
    }
  }

  const resolved = resolveLiveUsersTarget(
    currentPrediction,
    Date.now(),
    base,
    variance,
  );
  const min = Math.max(1, resolved.targetBase - resolved.variance);
  const max = Math.max(min + 1, resolved.targetBase + resolved.variance);

  if (sharedCount === null) {
    const initial = calculateInitialCount(
      resolved.targetBase,
      resolved.variance,
    );
    broadcastCount(initial, resolved.targetBase);
  } else if (
    !resolved.isTransitioning &&
    (sharedCount < min || sharedCount > max)
  ) {
    const adjusted = clamp(sharedCount, min, max);
    broadcastCount(adjusted, resolved.targetBase);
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
  if (sharedCount !== null) return sharedCount;
  return resolveLiveUsersTarget(
    currentPrediction,
    Date.now(),
    currentBase,
    currentVariance,
  ).targetBase;
}

export function useLiveUsersCount(
  configuredBase = 1000,
  configuredVariance = 50,
  prediction: LiveUsersPrediction | null = null,
  refreshUrl = "/api/v1/live-users",
) {
  const baseCount = Math.max(1, configuredBase);
  const variance = Math.max(1, configuredVariance);

  React.useEffect(() => {
    syncPredictionAndDefaults(baseCount, variance, prediction, refreshUrl);
  }, [baseCount, variance, prediction, refreshUrl]);

  const getServerSnapshot = React.useCallback(() => {
    if (!prediction) return baseCount;
    return resolveLiveUsersTarget(
      prediction,
      prediction.generatedAtMs,
      baseCount,
      variance,
    ).targetBase;
  }, [baseCount, prediction, variance]);

  const getClientSnapshot = React.useCallback(() => {
    if (sharedCount !== null) return sharedCount;
    if (prediction) {
      return resolveLiveUsersTarget(
        prediction,
        prediction.generatedAtMs,
        baseCount,
        variance,
      ).targetBase;
    }
    return getSnapshot();
  }, [baseCount, prediction, variance]);

  const count = React.useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  const formatted = React.useMemo(() => count.toLocaleString("en-IN"), [count]);

  return {
    count,
    formatted,
    baseCount,
    variance,
  };
}
