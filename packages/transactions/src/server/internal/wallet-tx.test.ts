import assert from "node:assert/strict";
import test from "node:test";
import { getAppliedWalletDelta } from "./wallet-tx";

test("getAppliedWalletDelta applies withdrawal on pending and success only", () => {
  assert.equal(getAppliedWalletDelta("withdrawal", "pending", 500), -500);
  assert.equal(getAppliedWalletDelta("withdrawal", "success", 500), -500);
  assert.equal(getAppliedWalletDelta("withdrawal", "failed", 500), 0);
});

test("getAppliedWalletDelta applies bet only on success", () => {
  assert.equal(getAppliedWalletDelta("bet", "success", 200), -200);
  assert.equal(getAppliedWalletDelta("bet", "pending", 200), 0);
  assert.equal(getAppliedWalletDelta("bet", "failed", 200), 0);
});

test("getAppliedWalletDelta applies settlement_subtract and credits only on success", () => {
  assert.equal(
    getAppliedWalletDelta("settlement_subtract", "success", 100),
    -100,
  );
  assert.equal(getAppliedWalletDelta("settlement_subtract", "pending", 100), 0);
  assert.equal(getAppliedWalletDelta("settlement_subtract", "failed", 100), 0);

  for (const kind of [
    "deposit",
    "bet_win",
    "bet_refund",
    "settlement_add",
    "bonus",
  ] as const) {
    assert.equal(getAppliedWalletDelta(kind, "success", 300), 300);
    assert.equal(getAppliedWalletDelta(kind, "pending", 300), 0);
    assert.equal(getAppliedWalletDelta(kind, "failed", 300), 0);
  }
});
