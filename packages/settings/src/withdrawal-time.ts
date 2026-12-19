import { z } from "zod";

const IST_OFFSET_MS = 330 * 60 * 1000;
const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export interface WithdrawalTimeWindow {
  startTime: string;
  endTime: string;
}

export const DEFAULT_WITHDRAWAL_TIME_WINDOW: WithdrawalTimeWindow = {
  startTime: "09:00",
  endTime: "21:00",
};

export const withdrawalTimeWindowSchema = z
  .object({
    startTime: z
      .string()
      .trim()
      .regex(TIME_24H_REGEX, "Start time must be in HH:mm format."),
    endTime: z
      .string()
      .trim()
      .regex(TIME_24H_REGEX, "End time must be in HH:mm format."),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.startTime === val.endTime) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Start time and end time cannot be the same.",
      });
    }
  });

function parseTimeToMinutes(timeStr: string): number | null {
  const match = TIME_24H_REGEX.exec(timeStr.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export function normalizeWithdrawalTimeWindow(
  raw: unknown,
): WithdrawalTimeWindow {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      return DEFAULT_WITHDRAWAL_TIME_WINDOW;
    }
  }
  if (!obj || typeof obj !== "object") {
    return DEFAULT_WITHDRAWAL_TIME_WINDOW;
  }
  const candidate = obj as { startTime?: unknown; endTime?: unknown };
  const parsed = withdrawalTimeWindowSchema.safeParse({
    startTime: candidate.startTime,
    endTime: candidate.endTime,
  });
  if (parsed.success) {
    return parsed.data;
  }
  return DEFAULT_WITHDRAWAL_TIME_WINDOW;
}

export function getIstMinutesOfDay(now: Date | number = Date.now()): number {
  const utcMs = typeof now === "number" ? now : now.getTime();
  const istDate = new Date(utcMs + IST_OFFSET_MS);
  return istDate.getUTCHours() * 60 + istDate.getUTCMinutes();
}

/**
 * Checks whether the given instant (in IST) falls inside the configured
 * withdrawal window. Supports both same-day (09:00 -> 21:00) and overnight
 * (22:00 -> 06:00) windows.
 */
export function isWithinWithdrawalTimeWindow(
  window: WithdrawalTimeWindow,
  now: Date | number = Date.now(),
): boolean {
  const startMin = parseTimeToMinutes(window.startTime);
  const endMin = parseTimeToMinutes(window.endTime);
  if (startMin === null || endMin === null || startMin === endMin) {
    return true;
  }

  const currentMin = getIstMinutesOfDay(now);
  if (startMin < endMin) {
    return currentMin >= startMin && currentMin < endMin;
  }

  // Overnight window (e.g. 22:00 -> 06:00)
  return currentMin >= startMin || currentMin < endMin;
}

export function formatTime24To12(time24: string): string {
  const minutes = parseTimeToMinutes(time24);
  if (minutes === null) return time24;
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatWithdrawalTimeWindowLabel(
  window: WithdrawalTimeWindow,
): string {
  return `${formatTime24To12(window.startTime)} – ${formatTime24To12(window.endTime)}`;
}
