import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_WITHDRAWAL_TIME_WINDOW,
  formatTime24To12,
  formatWithdrawalTimeWindowLabel,
  isWithinWithdrawalTimeWindow,
  normalizeWithdrawalTimeWindow,
  withdrawalTimeWindowSchema,
} from "./withdrawal-time";

function istAt(hhmm: string): Date {
  return new Date(`2026-12-19T${hhmm}:00.000+05:30`);
}

test("withdrawalTimeWindowSchema validates times and rejects identical range", () => {
  assert.equal(
    withdrawalTimeWindowSchema.safeParse({
      startTime: "09:00",
      endTime: "21:00",
    }).success,
    true,
  );
  assert.equal(
    withdrawalTimeWindowSchema.safeParse({
      startTime: "10:00",
      endTime: "10:00",
    }).success,
    false,
  );
  assert.equal(
    withdrawalTimeWindowSchema.safeParse({
      startTime: "25:00",
      endTime: "21:00",
    }).success,
    false,
  );
});

test("normalizeWithdrawalTimeWindow parses JSON strings and falls back safely", () => {
  assert.deepEqual(
    normalizeWithdrawalTimeWindow(
      JSON.stringify({ startTime: "08:30", endTime: "20:00" }),
    ),
    { startTime: "08:30", endTime: "20:00" },
  );
  assert.deepEqual(
    normalizeWithdrawalTimeWindow(
      JSON.stringify({ enabled: true, startTime: "08:30", endTime: "20:00" }),
    ),
    { startTime: "08:30", endTime: "20:00" },
  );
  assert.deepEqual(
    normalizeWithdrawalTimeWindow("not-json"),
    DEFAULT_WITHDRAWAL_TIME_WINDOW,
  );
  assert.deepEqual(
    normalizeWithdrawalTimeWindow(null),
    DEFAULT_WITHDRAWAL_TIME_WINDOW,
  );
});

test("isWithinWithdrawalTimeWindow enforces same-day windows", () => {
  const cfg = { startTime: "09:00", endTime: "21:00" };
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("08:59")), false);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("09:00")), true);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("15:30")), true);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("20:59")), true);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("21:00")), false);
});

test("isWithinWithdrawalTimeWindow enforces overnight windows", () => {
  const cfg = { startTime: "22:00", endTime: "06:00" };
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("21:59")), false);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("22:00")), true);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("00:30")), true);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("05:59")), true);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("06:00")), false);
  assert.equal(isWithinWithdrawalTimeWindow(cfg, istAt("12:00")), false);
});

test("format helpers render 12-hour labels", () => {
  assert.equal(formatTime24To12("00:00"), "12:00 AM");
  assert.equal(formatTime24To12("09:05"), "9:05 AM");
  assert.equal(formatTime24To12("12:00"), "12:00 PM");
  assert.equal(formatTime24To12("21:30"), "9:30 PM");
  assert.equal(
    formatWithdrawalTimeWindowLabel({
      startTime: "09:00",
      endTime: "21:30",
    }),
    "9:00 AM – 9:30 PM",
  );
});
