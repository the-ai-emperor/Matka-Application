import assert from "node:assert/strict";
import test from "node:test";
import { assertWithdrawalEligibility } from "./withdrawal-eligibility";

const validInput = {
  withdrawalEnabled: true,
  isWithdrawalEnabled: true,
  withdrawalTimeWindow: {
    startTime: "09:00",
    endTime: "21:00",
  },
  walletBalance: 1500,
  minWithdrawalRupees: 1000,
  depositTotal: 500,
  betTotal: 100,
  now: new Date("2026-12-19T12:00:00.000+05:30"),
};

test("assertWithdrawalEligibility allows withdrawal when all checks pass", () => {
  assert.doesNotThrow(() => assertWithdrawalEligibility(validInput));
  assert.doesNotThrow(() =>
    assertWithdrawalEligibility({
      ...validInput,
      walletBalance: 1000,
    }),
  );
});

test("assertWithdrawalEligibility rejects website-wide and user-level withdrawal blocks", () => {
  assert.throws(
    () =>
      assertWithdrawalEligibility({
        ...validInput,
        withdrawalEnabled: false,
      }),
    /disabled across the website/i,
  );

  assert.throws(
    () =>
      assertWithdrawalEligibility({
        ...validInput,
        isWithdrawalEnabled: false,
      }),
    /disabled for your account/i,
  );
});

test("assertWithdrawalEligibility enforces minimum balance, deposit, and bet conditions", () => {
  assert.throws(
    () =>
      assertWithdrawalEligibility({
        ...validInput,
        walletBalance: 999,
      }),
    /balance must be at least/i,
  );

  assert.throws(
    () =>
      assertWithdrawalEligibility({
        ...validInput,
        depositTotal: 0,
      }),
    /at least one successful deposit/i,
  );

  assert.throws(
    () =>
      assertWithdrawalEligibility({
        ...validInput,
        betTotal: 0,
      }),
    /place at least one bet/i,
  );
});

test("assertWithdrawalEligibility enforces withdrawal time window", () => {
  const windowCfg = {
    startTime: "09:00",
    endTime: "21:00",
  };

  assert.doesNotThrow(() =>
    assertWithdrawalEligibility({
      ...validInput,
      withdrawalTimeWindow: windowCfg,
      now: new Date("2026-12-19T12:00:00.000+05:30"),
    }),
  );

  assert.throws(
    () =>
      assertWithdrawalEligibility({
        ...validInput,
        withdrawalTimeWindow: windowCfg,
        now: new Date("2026-12-19T08:30:00.000+05:30"),
      }),
    /only allowed between/i,
  );
});
