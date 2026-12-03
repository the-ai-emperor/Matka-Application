import type { MarketResult } from "@repo/markets/types";

export interface DayResultItem {
  date: string;
  openPanna?: string | null;
  closePanna?: string | null;
  openDigit?: string | null;
  closeDigit?: string | null;
  jodi?: string | null;
  isDeclared: boolean;
}

export interface WeekChartRow {
  weekKey: string;
  startDate: string;
  endDate: string;
  label: string;
  days: (DayResultItem | null)[];
}

export const CHART_DAY_NAMES = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export function parseChartDateUTC(dateStr: string): Date {
  const [year = 1970, month = 1, day = 1] = dateStr
    .slice(0, 10)
    .split("-")
    .map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatShortDMY(d: Date): string {
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const year = String(d.getUTCFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
}

export function groupResultsIntoWeeks(
  results: readonly MarketResult[],
): WeekChartRow[] {
  const weekMap = new Map<string, (DayResultItem | null)[]>();

  for (const r of results) {
    const d = parseChartDateUTC(r.resultDate);
    const dayOfWeek = d.getUTCDay();
    const monOffset = (dayOfWeek + 6) % 7;

    const monday = new Date(d.getTime());
    monday.setUTCDate(monday.getUTCDate() - monOffset);
    const weekKey = monday.toISOString().slice(0, 10);

    if (!weekMap.has(weekKey)) {
      weekMap.set(weekKey, [null, null, null, null, null, null, null]);
    }

    const rowDays = weekMap.get(weekKey);
    if (!rowDays) continue;

    const isDeclared = Boolean(r.fullResultAt || (r.openPanna && r.closePanna));

    rowDays[monOffset] = {
      date: r.resultDate.slice(0, 10),
      openPanna: r.openPanna,
      closePanna: r.closePanna,
      openDigit: r.openDigit,
      closeDigit: r.closeDigit,
      jodi: r.jodi,
      isDeclared,
    };
  }

  const sortedKeys = Array.from(weekMap.keys()).sort((a, b) =>
    b.localeCompare(a),
  );

  return sortedKeys.map((weekKey) => {
    const monday = parseChartDateUTC(weekKey);
    const sunday = new Date(monday.getTime());
    sunday.setUTCDate(sunday.getUTCDate() + 6);

    const startDate = weekKey;
    const endDate = sunday.toISOString().slice(0, 10);
    const label = `${formatShortDMY(sunday)} to ${formatShortDMY(monday)}`;

    return {
      weekKey,
      startDate,
      endDate,
      label,
      days: weekMap.get(weekKey) ?? [
        null,
        null,
        null,
        null,
        null,
        null,
        null,
      ],
    };
  });
}

export function extractAvailableYears(
  results: readonly MarketResult[],
): string[] {
  const yearSet = new Set<string>();
  for (const r of results) {
    const year = r.resultDate.slice(0, 4);
    if (year) yearSet.add(year);
  }
  const sorted = Array.from(yearSet).sort((a, b) => b.localeCompare(a));
  return ["All", ...sorted];
}

