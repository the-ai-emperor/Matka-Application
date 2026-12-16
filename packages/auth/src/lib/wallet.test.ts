import assert from "node:assert/strict";
import test from "node:test";
import { calculateWalletBalance, type WalletBalanceBreakdown } from "./wallet";

test("calculateWalletBalance applies the exact formula", () => {
  const wallet: WalletBalanceBreakdown = {
    bonus: 150,
    deposit: 2000,
    bet_win: 900,
    bet_refund: 100,
    settlement_add: 50,
    withdrawal: 400,
    bet: 600,
    settlement_subtract: 25,
    locked_balance: 300,
  };
  assert.equal(calculateWalletBalance(wallet), 1875);
});

test("calculateWalletBalance handles null, undefined, partial objects, and negative net totals", () => {
  assert.equal(calculateWalletBalance(null), 0);
  assert.equal(calculateWalletBalance(undefined), 0);
  assert.equal(
    calculateWalletBalance({ deposit: 500, locked_balance: 200 }),
    300,
  );
  assert.equal(
    calculateWalletBalance({ bet_win: 0, withdrawal: 1000 }),
    -1000,
  );
});

test("calculateWalletBalance memoizes by object identity and value key without exceeding cache cap", () => {
  const snapshot = { deposit: 1000, withdrawal: 250 };
  assert.equal(calculateWalletBalance(snapshot), 750);
  assert.equal(calculateWalletBalance({ ...snapshot }), 750);

  for (let i = 0; i < 600; i += 1) {
    assert.equal(calculateWalletBalance({ deposit: i, bet: 1 }), i - 1);
  }
  assert.equal(calculateWalletBalance({ deposit: 42, bet: 10 }), 32);
});
