import type {
  Market,
  MarketComputedStatus,
  MarketHoliday,
  MarketResultSummary,
} from "../types";

export const WEEKDAYS = [
  { key: "monday", label: "Mon" },
  { key: "tuesday", label: "Tue" },
  { key: "wednesday", label: "Wed" },
  { key: "thursday", label: "Thu" },
  { key: "friday", label: "Fri" },
  { key: "saturday", label: "Sat" },
  { key: "sunday", label: "Sun" },
] as const;

export function formatTimeTo12Hour(timeStr?: string): string {
  if (!timeStr) return "—";
  const [hourStr = "", minStr] = timeStr.split(":");
  let hour = parseInt(hourStr, 10);
  const min = minStr || "00";
  if (Number.isNaN(hour)) return timeStr;
  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${min} ${period}`;
}

export function getCurrentIstTimeInfo(date: Date = new Date()) {
  const dateStr = date.toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const weekday = date
    .toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "Asia/Kolkata",
    })
    .toLowerCase();
  const timeStr = date.toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour12: false,
  });
  return { dateStr, weekday, timeStr };
}

function normalizeTime(time: string): string {
  const parts = time.split(":");
  const h = parts[0]?.padStart(2, "0") || "00";
  const m = parts[1]?.padStart(2, "0") || "00";
  const s = parts[2]?.padStart(2, "0") || "00";
  return `${h}:${m}:${s}`;
}

export function computeMarketStatus(
  market: Market,
  dateHolidays: MarketHoliday[] = [],
  result?: MarketResultSummary | null,
  now: Date = new Date(),
): MarketComputedStatus {
  const formattedOpenTime = formatTimeTo12Hour(market.openingTime);
  const formattedCloseTime = formatTimeTo12Hour(market.closingTime);

  if (!market.isActive) {
    return {
      status: "inactive",
      statusLabel: "Inactive",
      isTodayHoliday: false,
      formattedOpenTime,
      formattedCloseTime,
    };
  }

  if (market.isHoliday) {
    return {
      status: "holiday",
      statusLabel: "Holiday (Manual)",
      isTodayHoliday: true,
      holidayReason: "Emergency / Instant Holiday",
      formattedOpenTime,
      formattedCloseTime,
    };
  }

  const { dateStr, weekday, timeStr } = getCurrentIstTimeInfo(now);
  const curTimeNorm = normalizeTime(timeStr);
  const openTimeNorm = normalizeTime(market.openingTime);
  const closeTimeNorm = normalizeTime(market.closingTime);

  const isWeeklyHoliday = (market.weeklyHolidays || [])
    .map((d) => d.toLowerCase())
    .includes(weekday);

  if (isWeeklyHoliday) {
    const dayCap = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    return {
      status: "holiday",
      statusLabel: "Weekly Holiday",
      isTodayHoliday: true,
      holidayReason: `Weekly Holiday (${dayCap})`,
      formattedOpenTime,
      formattedCloseTime,
    };
  }

  const customHoliday = dateHolidays.find(
    (h) => h.marketId === market.id && h.date === dateStr,
  );

  if (customHoliday) {
    return {
      status: "holiday",
      statusLabel: "Festival Holiday",
      isTodayHoliday: true,
      holidayReason: customHoliday.reason,
      formattedOpenTime,
      formattedCloseTime,
    };
  }

  const base = {
    formattedOpenTime,
    formattedCloseTime,
    isTodayHoliday: false,
  };

  const isOpenResultDeclared = Boolean(
    result?.halfResultAt || result?.openPanna,
  );
  const isCloseResultDeclared = Boolean(
    result?.fullResultAt || (result?.closePanna && result?.openPanna),
  );

  let isOpenTimePassed: boolean;
  let isCloseTimePassed: boolean;

  if (closeTimeNorm < openTimeNorm) {
    if (curTimeNorm < closeTimeNorm) {
      isOpenTimePassed = true;
      isCloseTimePassed = true;
    } else if (curTimeNorm < openTimeNorm) {
      isOpenTimePassed = false;
      isCloseTimePassed = false;
    } else {
      isOpenTimePassed = true;
      isCloseTimePassed = false;
    }
  } else {
    isOpenTimePassed = curTimeNorm >= openTimeNorm;
    isCloseTimePassed = curTimeNorm >= closeTimeNorm;
  }

  if (isCloseResultDeclared || isCloseTimePassed) {
    return { ...base, status: "closed", statusLabel: "Closed" };
  }

  if (isOpenResultDeclared || isOpenTimePassed) {
    return { ...base, status: "opened", statusLabel: "Opened" };
  }

  return { ...base, status: "running", statusLabel: "Running" };
}

export function isMarketHolidayOnDate(
  market: Market,
  dateStr: string,
  holidays: readonly MarketHoliday[] = [],
): { isHoliday: boolean; holidayReason?: string } {
  const { dateStr: todayStr } = getCurrentIstTimeInfo();
  if (dateStr === todayStr && market.isHoliday) {
    return { isHoliday: true, holidayReason: "Emergency Holiday" };
  }

  const customHoliday = holidays.find(
    (h) => h.marketId === market.id && h.date === dateStr,
  );
  if (customHoliday) {
    return {
      isHoliday: true,
      holidayReason: customHoliday.reason || "Festival Holiday",
    };
  }

  if (market.weeklyHolidays && market.weeklyHolidays.length > 0) {
    const [y, m, d] = dateStr.split("-").map(Number);
    if (y && m && d) {
      const targetDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      const weekday = targetDate
        .toLocaleDateString("en-US", {
          weekday: "long",
          timeZone: "Asia/Kolkata",
        })
        .toLowerCase();
      const isWeekly = market.weeklyHolidays
        .map((w) => w.toLowerCase())
        .includes(weekday);
      if (isWeekly) {
        const dayCap = weekday.charAt(0).toUpperCase() + weekday.slice(1);
        return { isHoliday: true, holidayReason: `Weekly Holiday (${dayCap})` };
      }
    }
  }

  return { isHoliday: false };
}

export function checkDateHoliday(
  dateStr: string,
  holidays: readonly MarketHoliday[] = [],
  markets: readonly Market[] = [],
  specificMarketId?: string,
): { hasHoliday: boolean; holidayReason?: string } {
  if (!dateStr) return { hasHoliday: false };
  const targetMarkets = specificMarketId
    ? markets.filter((m) => m.id === specificMarketId)
    : markets;

  const reasons: string[] = [];
  for (const m of targetMarkets) {
    const info = isMarketHolidayOnDate(m, dateStr, holidays);
    if (info.isHoliday && info.holidayReason) {
      reasons.push(
        specificMarketId
          ? info.holidayReason
          : `${m.name}: ${info.holidayReason}`,
      );
    }
  }

  return {
    hasHoliday: reasons.length > 0,
    holidayReason: reasons[0],
  };
}
