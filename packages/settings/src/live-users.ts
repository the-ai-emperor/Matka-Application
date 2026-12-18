import { z } from "zod";

export const LIVE_USERS_STEP_MINUTES = 30;
export const LIVE_USERS_MINUTES_PER_DAY = 24 * 60;
export const LIVE_USERS_TRANSITION_MS = 2 * 60 * 1000;
export const LIVE_USERS_PREDICTION_WINDOW_MS = 60 * 60 * 1000;

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const JS_DAY_TO_WEEKDAY = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
] as const;

export const LIVE_USERS_WEEKDAYS = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;

export type LiveUsersWeekday = (typeof LIVE_USERS_WEEKDAYS)[number];

export const LIVE_USERS_WEEKDAY_META: Record<
  LiveUsersWeekday,
  { short: string; label: string }
> = {
  mon: { short: "Mon", label: "Monday" },
  tue: { short: "Tue", label: "Tuesday" },
  wed: { short: "Wed", label: "Wednesday" },
  thu: { short: "Thu", label: "Thursday" },
  fri: { short: "Fri", label: "Friday" },
  sat: { short: "Sat", label: "Saturday" },
  sun: { short: "Sun", label: "Sunday" },
};

export interface LiveUsersSlot {
  id: string;
  startMinutes: number;
  endMinutes: number;
  targetCount: number;
  variance?: number;
}

export interface LiveUsersScheduleConfig {
  days: Record<LiveUsersWeekday, LiveUsersSlot[]>;
}

export interface LiveUsersSegment {
  startMs: number;
  endMs: number;
  fromCount: number;
  toCount: number;
  variance: number;
  transitionStartMs: number;
  transitionEndMs: number;
}

export interface LiveUsersPrediction {
  generatedAtMs: number;
  validUntilMs: number;
  fallbackCount: number;
  fallbackVariance: number;
  segments: LiveUsersSegment[];
}

export function createEmptyLiveUsersSchedule(): LiveUsersScheduleConfig {
  return {
    days: {
      mon: [],
      tue: [],
      wed: [],
      thu: [],
      fri: [],
      sat: [],
      sun: [],
    },
  };
}

export const liveUsersSlotSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    startMinutes: z
      .number()
      .int()
      .min(0)
      .max(LIVE_USERS_MINUTES_PER_DAY - LIVE_USERS_STEP_MINUTES)
      .refine((v) => v % LIVE_USERS_STEP_MINUTES === 0, {
        message: "Start time must align with 30-minute intervals.",
      }),
    endMinutes: z
      .number()
      .int()
      .min(LIVE_USERS_STEP_MINUTES)
      .max(LIVE_USERS_MINUTES_PER_DAY)
      .refine((v) => v % LIVE_USERS_STEP_MINUTES === 0, {
        message: "End time must align with 30-minute intervals.",
      }),
    targetCount: z.number().int().min(1).max(1_000_000),
    variance: z.number().int().min(1).max(100_000).optional(),
  })
  .strict()
  .superRefine((slot, ctx) => {
    const duration = slot.endMinutes - slot.startMinutes;
    if (duration < LIVE_USERS_STEP_MINUTES) {
      ctx.addIssue({
        code: "custom",
        path: ["endMinutes"],
        message: "Minimum slot duration is 30 minutes.",
      });
    }
    if (duration > LIVE_USERS_MINUTES_PER_DAY) {
      ctx.addIssue({
        code: "custom",
        path: ["endMinutes"],
        message: "Maximum slot duration is 24 hours (full day).",
      });
    }
  });

export const liveUsersScheduleSchema = z
  .object({
    days: z
      .object({
        mon: z.array(liveUsersSlotSchema),
        tue: z.array(liveUsersSlotSchema),
        wed: z.array(liveUsersSlotSchema),
        thu: z.array(liveUsersSlotSchema),
        fri: z.array(liveUsersSlotSchema),
        sat: z.array(liveUsersSlotSchema),
        sun: z.array(liveUsersSlotSchema),
      })
      .strict(),
  })
  .strict()
  .superRefine((config, ctx) => {
    for (const day of LIVE_USERS_WEEKDAYS) {
      const sorted = [...config.days[day]].sort(
        (a, b) => a.startMinutes - b.startMinutes,
      );
      for (let i = 1; i < sorted.length; i += 1) {
        const prev = sorted[i - 1]!;
        const curr = sorted[i]!;
        if (prev.endMinutes > curr.startMinutes) {
          ctx.addIssue({
            code: "custom",
            path: ["days", day],
            message: `${LIVE_USERS_WEEKDAY_META[day].label} has overlapping slots (${formatMinutes12h(prev.startMinutes)}-${formatMinutes12h(prev.endMinutes)} and ${formatMinutes12h(curr.startMinutes)}-${formatMinutes12h(curr.endMinutes)}).`,
          });
        }
      }
    }
  });

export function normalizeLiveUsersSchedule(
  raw: unknown,
): LiveUsersScheduleConfig {
  const empty = createEmptyLiveUsersSchedule();
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      return empty;
    }
  }
  if (!obj || typeof obj !== "object") return empty;
  const daysRaw = (obj as { days?: unknown }).days;
  if (!daysRaw || typeof daysRaw !== "object") return empty;

  const next = createEmptyLiveUsersSchedule();
  for (const day of LIVE_USERS_WEEKDAYS) {
    const rawSlots = (daysRaw as Record<string, unknown>)[day];
    if (!Array.isArray(rawSlots)) continue;
    const validSlots: LiveUsersSlot[] = [];
    for (const entry of rawSlots) {
      const parsed = liveUsersSlotSchema.safeParse(entry);
      if (parsed.success) {
        validSlots.push(parsed.data);
      }
    }
    validSlots.sort((a, b) => a.startMinutes - b.startMinutes);
    next.days[day] = validSlots;
  }

  return next;
}

export function formatMinutes12h(minutes: number): string {
  if (minutes === LIVE_USERS_MINUTES_PER_DAY) return "12:00 AM (End of day)";
  const clamped = Math.max(
    0,
    Math.min(LIVE_USERS_MINUTES_PER_DAY - 1, minutes),
  );
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatMinutes24h(minutes: number): string {
  const clamped = Math.max(0, Math.min(LIVE_USERS_MINUTES_PER_DAY, minutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function getIstDayInfo(utcMs: number): {
  weekday: LiveUsersWeekday;
  minuteOfDay: number;
  dayStartUtcMs: number;
} {
  const istMs = utcMs + IST_OFFSET_MS;
  const istDate = new Date(istMs);
  const weekday = JS_DAY_TO_WEEKDAY[istDate.getUTCDay()]!;
  const minuteOfDay = istDate.getUTCHours() * 60 + istDate.getUTCMinutes();
  const istMidnightMs = Date.UTC(
    istDate.getUTCFullYear(),
    istDate.getUTCMonth(),
    istDate.getUTCDate(),
  );
  const dayStartUtcMs = istMidnightMs - IST_OFFSET_MS;
  return { weekday, minuteOfDay, dayStartUtcMs };
}

interface ResolvedSlotState {
  targetCount: number;
  variance: number;
}

function resolveStateAt(
  schedule: LiveUsersScheduleConfig,
  fallbackCount: number,
  fallbackVariance: number,
  utcMs: number,
): ResolvedSlotState {
  const { weekday, minuteOfDay } = getIstDayInfo(utcMs);
  const slots = schedule.days[weekday];
  for (const slot of slots) {
    if (minuteOfDay >= slot.startMinutes && minuteOfDay < slot.endMinutes) {
      return {
        targetCount: Math.max(1, slot.targetCount),
        variance: Math.max(1, slot.variance ?? fallbackVariance),
      };
    }
  }
  return {
    targetCount: Math.max(1, fallbackCount),
    variance: Math.max(1, fallbackVariance),
  };
}

function collectBoundaryTimes(
  schedule: LiveUsersScheduleConfig,
  windowStartMs: number,
  windowEndMs: number,
): number[] {
  const points = new Set<number>([windowStartMs, windowEndMs]);
  const { dayStartUtcMs } = getIstDayInfo(windowStartMs);

  for (const dayOffset of [-1, 0, 1]) {
    const baseMidnightMs = dayStartUtcMs + dayOffset * DAY_MS;
    const { weekday } = getIstDayInfo(baseMidnightMs + 12 * 60 * 60 * 1000);
    for (const slot of schedule.days[weekday]) {
      const sMs = baseMidnightMs + slot.startMinutes * 60 * 1000;
      const eMs = baseMidnightMs + slot.endMinutes * 60 * 1000;
      if (sMs >= windowStartMs - DAY_MS && sMs <= windowEndMs) {
        points.add(sMs);
      }
      if (eMs >= windowStartMs - DAY_MS && eMs <= windowEndMs) {
        points.add(eMs);
      }
    }
  }

  return Array.from(points)
    .filter((t) => t >= windowStartMs - DAY_MS && t <= windowEndMs)
    .sort((a, b) => a - b);
}

/**
 * Generates a compact 1-hour lookahead prediction in IST so the client only fetches
 * live-user targets at most once per hour (or on initial app load) with smooth
 * 2-minute transitions whenever configured traffic changes between slots.
 */
export function buildLiveUsersPrediction(params: {
  schedule: LiveUsersScheduleConfig;
  fallbackCount: number;
  fallbackVariance: number;
  nowMs?: number;
  windowMs?: number;
  transitionMs?: number;
}): LiveUsersPrediction {
  const nowMs = params.nowMs ?? Date.now();
  const windowMs = params.windowMs ?? LIVE_USERS_PREDICTION_WINDOW_MS;
  const transitionMs = params.transitionMs ?? LIVE_USERS_TRANSITION_MS;
  const validUntilMs = nowMs + windowMs;
  const safeFallbackCount = Math.max(
    1,
    Math.round(params.fallbackCount || 1000),
  );
  const safeFallbackVariance = Math.max(
    1,
    Math.round(params.fallbackVariance || 50),
  );

  const boundaries = collectBoundaryTimes(params.schedule, nowMs, validUntilMs);

  interface RawRun {
    startMs: number;
    endMs: number;
    targetCount: number;
    variance: number;
  }

  const rawRuns: RawRun[] = [];
  for (let i = 0; i < boundaries.length - 1; i += 1) {
    const segStart = boundaries[i]!;
    const segEnd = boundaries[i + 1]!;
    if (segEnd <= segStart) continue;
    const state = resolveStateAt(
      params.schedule,
      safeFallbackCount,
      safeFallbackVariance,
      segStart + 1,
    );
    const prevRun = rawRuns[rawRuns.length - 1];
    if (
      prevRun &&
      prevRun.targetCount === state.targetCount &&
      prevRun.variance === state.variance &&
      prevRun.endMs === segStart
    ) {
      prevRun.endMs = segEnd;
    } else {
      rawRuns.push({
        startMs: segStart,
        endMs: segEnd,
        targetCount: state.targetCount,
        variance: state.variance,
      });
    }
  }

  const segments: LiveUsersSegment[] = [];
  for (let i = 0; i < rawRuns.length; i += 1) {
    const run = rawRuns[i]!;
    if (run.endMs <= nowMs || run.startMs >= validUntilMs) continue;

    const prevRun = i > 0 ? rawRuns[i - 1]! : null;
    const prevState =
      prevRun ??
      resolveStateAt(
        params.schedule,
        safeFallbackCount,
        safeFallbackVariance,
        run.startMs - 1,
      );

    const hasTransition =
      prevState.targetCount !== run.targetCount &&
      nowMs < run.startMs + transitionMs;

    const clippedStart = Math.max(run.startMs, nowMs);
    const clippedEnd = Math.min(run.endMs, validUntilMs);
    if (clippedEnd <= clippedStart) continue;

    segments.push({
      startMs: clippedStart,
      endMs: clippedEnd,
      fromCount: hasTransition ? prevState.targetCount : run.targetCount,
      toCount: run.targetCount,
      variance: run.variance,
      transitionStartMs: hasTransition ? run.startMs : clippedStart,
      transitionEndMs: hasTransition
        ? Math.min(run.endMs, run.startMs + transitionMs)
        : clippedStart,
    });
  }

  if (segments.length === 0) {
    const current = resolveStateAt(
      params.schedule,
      safeFallbackCount,
      safeFallbackVariance,
      nowMs,
    );
    segments.push({
      startMs: nowMs,
      endMs: validUntilMs,
      fromCount: current.targetCount,
      toCount: current.targetCount,
      variance: current.variance,
      transitionStartMs: nowMs,
      transitionEndMs: nowMs,
    });
  }

  return {
    generatedAtMs: nowMs,
    validUntilMs,
    fallbackCount: safeFallbackCount,
    fallbackVariance: safeFallbackVariance,
    segments,
  };
}

export function resolveLiveUsersTarget(
  prediction: LiveUsersPrediction | null | undefined,
  nowMs = Date.now(),
  defaultCount = 1000,
  defaultVariance = 50,
): {
  targetBase: number;
  variance: number;
  isTransitioning: boolean;
} {
  if (!prediction || prediction.segments.length === 0) {
    return {
      targetBase: Math.max(1, defaultCount),
      variance: Math.max(1, defaultVariance),
      isTransitioning: false,
    };
  }

  let active = prediction.segments.find(
    (seg) => nowMs >= seg.startMs && nowMs < seg.endMs,
  );
  if (!active) {
    active =
      nowMs < prediction.segments[0]!.startMs
        ? prediction.segments[0]!
        : prediction.segments[prediction.segments.length - 1]!;
  }

  const variance = Math.max(1, active.variance || prediction.fallbackVariance);
  if (
    active.fromCount !== active.toCount &&
    active.transitionEndMs > active.transitionStartMs &&
    nowMs < active.transitionEndMs
  ) {
    const rawProgress =
      (nowMs - active.transitionStartMs) /
      (active.transitionEndMs - active.transitionStartMs);
    const t = Math.max(0, Math.min(1, rawProgress));
    // Smoothstep easing for gradual ramp up/down over the 2-minute window
    const eased = t * t * (3 - 2 * t);
    const interpolated = Math.round(
      active.fromCount + (active.toCount - active.fromCount) * eased,
    );
    return {
      targetBase: Math.max(1, interpolated),
      variance,
      isTransitioning: true,
    };
  }

  return {
    targetBase: Math.max(1, active.toCount),
    variance,
    isTransitioning: false,
  };
}
