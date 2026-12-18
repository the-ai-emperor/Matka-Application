import assert from "node:assert/strict";
import test from "node:test";
import {
  buildLiveUsersPrediction,
  createEmptyLiveUsersSchedule,
  liveUsersScheduleSchema,
  resolveLiveUsersTarget,
} from "./live-users";

// Helper to construct UTC ms for an IST wall-clock time on Monday 2026-12-21
function istMs(dateStr: string, timeStr: string): number {
  return new Date(`${dateStr}T${timeStr}+05:30`).getTime();
}

test("liveUsersScheduleSchema enforces 30-min multiples, min 30m, max 24h, and no overlap", () => {
  const valid = createEmptyLiveUsersSchedule();
  valid.days.mon = [
    {
      id: "s1",
      startMinutes: 17 * 60,
      endMinutes: 18 * 60 + 30,
      targetCount: 2000,
    },
    {
      id: "s2",
      startMinutes: 18 * 60 + 30,
      endMinutes: 20 * 60,
      targetCount: 500,
    },
  ];
  valid.days.sun = [
    {
      id: "full",
      startMinutes: 0,
      endMinutes: 1440,
      targetCount: 1500,
      variance: 80,
    },
  ];
  assert.equal(liveUsersScheduleSchema.safeParse(valid).success, true);

  const tooShort = createEmptyLiveUsersSchedule();
  tooShort.days.tue = [
    { id: "bad", startMinutes: 600, endMinutes: 615, targetCount: 500 },
  ];
  assert.equal(liveUsersScheduleSchema.safeParse(tooShort).success, false);

  const overlap = createEmptyLiveUsersSchedule();
  overlap.days.wed = [
    { id: "a", startMinutes: 600, endMinutes: 690, targetCount: 500 },
    { id: "b", startMinutes: 660, endMinutes: 720, targetCount: 800 },
  ];
  assert.equal(liveUsersScheduleSchema.safeParse(overlap).success, false);
});

test("buildLiveUsersPrediction builds 1-hour window with 2-minute smooth transition at Monday 18:30", () => {
  const schedule = createEmptyLiveUsersSchedule();
  schedule.days.mon = [
    {
      id: "m1",
      startMinutes: 17 * 60,
      endMinutes: 18 * 60 + 30,
      targetCount: 2000,
    },
    {
      id: "m2",
      startMinutes: 18 * 60 + 30,
      endMinutes: 20 * 60,
      targetCount: 500,
      variance: 25,
    },
  ];

  // App loads at Monday 18:00 IST -> 1h window runs 18:00..19:00 IST
  const loadMs = istMs("2026-12-21", "18:00:00");
  const prediction = buildLiveUsersPrediction({
    schedule,
    fallbackCount: 1000,
    fallbackVariance: 50,
    nowMs: loadMs,
  });

  assert.equal(prediction.validUntilMs, loadMs + 60 * 60 * 1000);
  assert.equal(prediction.segments.length, 2);

  // At 18:15: steady 2000
  const at1815 = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-21", "18:15:00"),
  );
  assert.equal(at1815.targetBase, 2000);
  assert.equal(at1815.isTransitioning, false);

  // At 18:30:00: starts transitioning from 2000 -> 500
  const at1830 = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-21", "18:30:00"),
  );
  assert.equal(at1830.targetBase, 2000);
  assert.equal(at1830.isTransitioning, true);

  // At 18:31:00 (halfway through 2-min transition): midpoint ~1250
  const at1831 = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-21", "18:31:00"),
  );
  assert.equal(at1831.targetBase, 1250);
  assert.equal(at1831.variance, 25);
  assert.equal(at1831.isTransitioning, true);

  // At 18:32:00: settled at 500
  const at1832 = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-21", "18:32:00"),
  );
  assert.equal(at1832.targetBase, 500);
  assert.equal(at1832.isTransitioning, false);
});

test("joining mid-transition at Monday 18:31 continues the remaining 1 minute smoothly", () => {
  const schedule = createEmptyLiveUsersSchedule();
  schedule.days.mon = [
    {
      id: "m1",
      startMinutes: 17 * 60,
      endMinutes: 18 * 60 + 30,
      targetCount: 2000,
    },
    {
      id: "m2",
      startMinutes: 18 * 60 + 30,
      endMinutes: 20 * 60,
      targetCount: 500,
    },
  ];

  const joinMs = istMs("2026-12-21", "18:31:00");
  const prediction = buildLiveUsersPrediction({
    schedule,
    fallbackCount: 1000,
    fallbackVariance: 50,
    nowMs: joinMs,
  });

  const rightAtLoad = resolveLiveUsersTarget(prediction, joinMs);
  assert.equal(rightAtLoad.targetBase, 1250);
  assert.equal(rightAtLoad.isTransitioning, true);

  const after1Min = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-21", "18:32:00"),
  );
  assert.equal(after1Min.targetBase, 500);
  assert.equal(after1Min.isTransitioning, false);
});

test("cross-midnight transition from Sunday 24:00 to Monday 00:00 resolves smoothly", () => {
  const schedule = createEmptyLiveUsersSchedule();
  schedule.days.sun = [
    {
      id: "sun-late",
      startMinutes: 23 * 60,
      endMinutes: 1440,
      targetCount: 1800,
    },
  ];

  const loadMs = istMs("2026-12-20", "23:45:00"); // Sunday 23:45 -> 1h ends Monday 00:45
  const prediction = buildLiveUsersPrediction({
    schedule,
    fallbackCount: 900,
    fallbackVariance: 40,
    nowMs: loadMs,
  });

  const atSun = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-20", "23:55:00"),
  );
  assert.equal(atSun.targetBase, 1800);

  const mid = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-21", "00:01:00"),
  );
  assert.equal(mid.targetBase, 1350);
  assert.equal(mid.isTransitioning, true);

  const mon = resolveLiveUsersTarget(
    prediction,
    istMs("2026-12-21", "00:02:00"),
  );
  assert.equal(mon.targetBase, 900);
  assert.equal(mon.isTransitioning, false);
});
