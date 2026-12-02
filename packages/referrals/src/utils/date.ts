export const IST_TIMEZONE = "Asia/Kolkata";

export interface DateRange {
  from?: string;
  to?: string;
}

const istYmdFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: IST_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatISTYMD(d: Date = new Date()): string {
  return istYmdFormatter.format(d);
}

export function getISTTodayYMD(d: Date = new Date()): string {
  return formatISTYMD(d);
}

export function getISTYesterdayYMD(d: Date = new Date()): string {
  return getISTDaysAgoYMD(1, d);
}

export function getISTDaysAgoYMD(days: number, d: Date = new Date()): string {
  const currentYMD = formatISTYMD(d);
  const [year = 1970, month = 1, day = 1] = currentYMD.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  utcDate.setUTCDate(utcDate.getUTCDate() - days);
  return formatISTYMD(utcDate);
}

export function getTodayDateRange(d: Date = new Date()): DateRange {
  const today = getISTTodayYMD(d);
  return { from: today, to: today };
}

export function getYesterdayDateRange(d: Date = new Date()): DateRange {
  const yesterday = getISTYesterdayYMD(d);
  return { from: yesterday, to: yesterday };
}

export function getLast7DaysDateRange(d: Date = new Date()): DateRange {
  return {
    from: getISTDaysAgoYMD(6, d),
    to: getISTTodayYMD(d),
  };
}

export function getLast30DaysDateRange(d: Date = new Date()): DateRange {
  return {
    from: getISTDaysAgoYMD(29, d),
    to: getISTTodayYMD(d),
  };
}

export function istDateToUtcStart(dateYmd?: string): string | undefined {
  if (!dateYmd?.trim()) return undefined;
  const clean = dateYmd.trim().split("T")[0] ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return undefined;
  return new Date(`${clean}T00:00:00.000+05:30`).toISOString();
}

export function istDateToUtcEnd(dateYmd?: string): string | undefined {
  if (!dateYmd?.trim()) return undefined;
  const clean = dateYmd.trim().split("T")[0] ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return undefined;
  return new Date(`${clean}T23:59:59.999+05:30`).toISOString();
}

export function istDateToUtcRange(
  dateFrom?: string,
  dateTo?: string,
): { fromUtc?: string; toUtc?: string } {
  let f = dateFrom?.trim() || undefined;
  let t = dateTo?.trim() || undefined;

  if (f && t && f > t) {
    [f, t] = [t, f];
  }

  return {
    fromUtc: istDateToUtcStart(f),
    toUtc: istDateToUtcEnd(t),
  };
}

