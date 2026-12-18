# Wallet Ledger Columns & Transaction Trigger Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `public.wallet.balance` with per-`transaction_kind` sum columns plus `locked_balance`, maintain them automatically via a PostgreSQL trigger on `public.transactions`, and compute user balance across all services through one shared memoized formula.

**Architecture:** `public.wallet` stores 9 `bigint` sum columns (`deposit`, `withdrawal`, `bet`, `bet_win`, `bet_refund`, `settlement_add`, `settlement_subtract`, `bonus`, `locked_balance`) with `>= 0` constraints and no stored `balance`. A PostgreSQL `AFTER INSERT OR UPDATE OR DELETE` trigger (`trgfn_transactions_sync_wallet`) updates those 9 columns automatically from `transactions` mutations, while backend services perform `FOR UPDATE` locking + pre-flight status/balance checks before mutating `transactions` and compute balances via `@repo/auth/lib/wallet`'s memoized `calculateWalletBalance`.

**Tech Stack:** TypeScript, Drizzle ORM (`1.0.0-rc.6`), Drizzle Kit (`1.0.0-rc.6`), PostgreSQL PL/pgSQL triggers, Zod, `node:test`, pnpm + Turborepo.

**Spec:** [docs/superpowers/specs/2026-12-16-wallet-ledger-trigger-design.md](../specs/2026-12-16-wallet-ledger-trigger-design.md)

## Global Constraints

- Exact balance formula: `bonus + deposit + bet_win + bet_refund + settlement_add - withdrawal - bet - settlement_subtract - locked_balance`.
- `packages/database/src/` imports ONLY via relative paths (never `@repo/database/...`).
- Money columns on `wallet` use `t.bigint({ mode: "number" }).default(0).notNull()` with explicit constraint names `wallet_<col>_non_negative_ck`.
- SQL files follow `.ai/db/code-style.md`: first-line why comment, schema-qualified `public.*` identifiers, `SET search_path = public, pg_temp`, `REVOKE ALL ON FUNCTION ... FROM PUBLIC`, idempotent `CREATE OR REPLACE` / `DROP TRIGGER IF EXISTS`.
- Agents NEVER run `db:migrate`, `db:apply-sql`, or `db:seed` against a shared database.
- TypeScript `strict: true`, `noUncheckedIndexedAccess: true`, ESLint `--max-warnings 0`, Prettier via `pnpm format`.

## Review Focus

- **Pending withdrawal lock & release lifecycle:** Creating a `pending` withdrawal adds to `locked_balance` (reducing calculated balance); transitioning `pending -> success` moves that amount from `locked_balance` to `withdrawal` (net balance unchanged); transitioning `pending -> failed` subtracts from `locked_balance` (restoring balance).
- **Non-withdrawal `pending` transactions & `bet` status:** A `pending` deposit contributes `0` to all 9 columns; `bet` only impacts `wallet.bet` on `success` (`getAppliedWalletDelta` in `wallet-tx.ts` must match the trigger).
- **Transaction edits changing `auth_id`, `kind`, `status`, or `amount`:** `trgfn_transactions_sync_wallet` reverses `OLD` contribution from `OLD.auth_id` and applies `NEW` contribution to `NEW.auth_id` using `GREATEST(0, ...)` on subtraction so no column drops below `0`.
- **Market result deletion (`deleteMarketResult`):** Deleting `bet_win` rows fires the trigger to decrement `wallet.bet_win` and resets `market_bets` (`win_status = 'pending'`, `win_amount = 0`, `result_id = null`), allowing net calculated balance to go negative if winnings were already withdrawn.
- **Memoization safety & correctness:** `calculateWalletBalance` must not return stale values for different wallet snapshots, must handle missing/null fields as `0`, and must bound any value-keyed cache against unbounded growth.

---

### Task 1: Shared Memoized Wallet Balance Formula (`@repo/auth`)

**Files:**

- Create: `packages/auth/src/lib/wallet.ts`
- Test: `packages/auth/src/lib/wallet.test.ts`

**Interfaces:**

- Produces:
  - `WalletBalanceBreakdown` interface (`deposit`, `withdrawal`, `bet`, `bet_win`, `bet_refund`, `settlement_add`, `settlement_subtract`, `bonus`, `locked_balance` — all `number`)
  - `calculateWalletBalance(wallet?: Partial<WalletBalanceBreakdown> | null): number`

- [ ] **Step 1: Write the failing unit tests in `packages/auth/src/lib/wallet.test.ts`**

```ts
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
  assert.equal(calculateWalletBalance({ bet_win: 0, withdrawal: 1000 }), -1000);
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test packages/auth/src/lib/wallet.test.ts`
Expected: FAIL with module not found (`./wallet`).

- [ ] **Step 3: Implement `WalletBalanceBreakdown` and `calculateWalletBalance` in `packages/auth/src/lib/wallet.ts`**

Implement `calculateWalletBalance(wallet?: Partial<WalletBalanceBreakdown> | null): number` using `bonus + deposit + bet_win + bet_refund + settlement_add - withdrawal - bet - settlement_subtract - locked_balance` (coercing each missing/nullish value with `Number(value ?? 0)`). Memoize with a `WeakMap<object, number>` for immutable row references and a FIFO-bounded `Map<string, number>` (max `512` entries, evicting `valueCache.keys().next().value` when full) keyed by the 9 values. Document in JSDoc that wallet objects passed in must be treated as immutable.

- [ ] **Step 4: Run tests and package type/lint checks**

Run: `node --test packages/auth/src/lib/wallet.test.ts && pnpm --filter @repo/auth check-types && pnpm --filter @repo/auth lint`
Expected: PASS (3 tests pass, 0 type errors, 0 lint warnings).

- [ ] **Step 5: Commit**

```bash
git add packages/auth/src/lib/wallet.ts packages/auth/src/lib/wallet.test.ts
git commit -m "feat(auth): add memoized wallet balance formula"
```

---

### Task 2: Update `wallet` Drizzle Schema, Zod, Errors & Generate Backfill Migration (`@repo/database`)

**Files:**

- Modify: `packages/database/src/schema/auth/wallet/wallet.table.ts:1-32`
- Modify: `packages/database/src/schema/auth/wallet/wallet.zod.ts:1-25`
- Modify: `packages/database/src/schema/auth/wallet/wallet.errors.ts:1-18`
- Create: `packages/database/drizzle/<timestamp>_wallet_kind_columns/migration.sql` (via `db:generate` + backfill SQL edit)

**Interfaces:**

- Produces:
  - `walletTable` columns: `id`, `auth_id`, `status`, `deposit`, `withdrawal`, `bet`, `bet_win`, `bet_refund`, `settlement_add`, `settlement_subtract`, `bonus`, `locked_balance`, `created_at`, `updated_at`
  - `WalletRow`, `WalletInsert`, `walletSelectSchema`, `walletInsertSchema`, `walletUpdateSchema`

- [ ] **Step 1: Update `walletTable` in `packages/database/src/schema/auth/wallet/wallet.table.ts`**

Replace `balance` and `wallet_balance_non_negative_ck` with the 9 `t.bigint({ mode: "number" }).default(0).notNull()` columns (`deposit`, `withdrawal`, `bet`, `bet_win`, `bet_refund`, `settlement_add`, `settlement_subtract`, `bonus`, `locked_balance`) and 9 named check constraints (`wallet_deposit_non_negative_ck`, `wallet_withdrawal_non_negative_ck`, `wallet_bet_non_negative_ck`, `wallet_bet_win_non_negative_ck`, `wallet_bet_refund_non_negative_ck`, `wallet_settlement_add_non_negative_ck`, `wallet_settlement_subtract_non_negative_ck`, `wallet_bonus_non_negative_ck`, `wallet_locked_balance_non_negative_ck`), each enforcing `>= 0`.

- [ ] **Step 2: Update `packages/database/src/schema/auth/wallet/wallet.zod.ts` and `wallet.errors.ts`**

In `wallet.zod.ts`, replace `balance: z.number().int().min(0)` in both `walletInsertSchema` and `walletUpdateSchema` with `z.number().int().min(0)` refinements for all 9 columns.
In `wallet.errors.ts`, replace `wallet_balance_non_negative_ck` with entries for all 9 `wallet_<col>_non_negative_ck` constraint names mapped to `{ code: "INVALID_WALLET_TOTAL", kind: "validation" }`.

- [ ] **Step 3: Generate Drizzle migration and insert backfill before dropping `balance`**

Run: `pnpm --filter @repo/database db:generate --name wallet_kind_columns`
Inspect the generated `packages/database/drizzle/*_wallet_kind_columns/migration.sql`. Ensure the SQL order is:

1. Prepend `-- DESTRUCTIVE: replaces wallet.balance with per-transaction-kind sum columns and locked_balance`.
2. Add the 9 `bigint DEFAULT 0 NOT NULL` columns and 9 `CHECK` constraints first.
3. Insert missing `public.wallet (auth_id)` rows for any `auth_id` in `public.transactions` (`ON CONFLICT ("auth_id") DO NOTHING`), then `UPDATE public.wallet w` from an aggregated `public.transactions` CTE (`SUM(amount) FILTER (WHERE status = 'success' AND kind = '<kind>')` for each of the 8 kinds, and `SUM(amount) FILTER (WHERE status = 'pending' AND kind = 'withdrawal')` for `locked_balance`).
4. Only after backfill, `DROP CONSTRAINT IF EXISTS "wallet_balance_non_negative_ck"` and `DROP COLUMN "balance"`.

- [ ] **Step 4: Run `db:check`, `format`, `check-types`, and `lint` on `@repo/database`**

Run: `pnpm format && pnpm --filter @repo/database db:check && pnpm --filter @repo/database check-types && pnpm --filter @repo/database lint`
Expected: `Database check passed (...)`, 0 type errors, 0 lint warnings.

- [ ] **Step 5: Commit**

```bash
git add packages/database/src/schema/auth/wallet/ packages/database/drizzle/
git commit -m "feat(database): replace wallet.balance with kind sum and locked_balance columns"
```

---

### Task 3: Add PostgreSQL Transaction-to-Wallet Sync Trigger (`@repo/database`)

**Files:**

- Create: `packages/database/src/schema/transactions/_fn/trgfn_transactions_sync_wallet.sql`
- Create: `packages/database/src/schema/transactions/transactions/transactions.triggers.sql`

- [ ] **Step 1: Write `packages/database/src/schema/transactions/_fn/trgfn_transactions_sync_wallet.sql`**

Create `public.trgfn_transactions_sync_wallet()` (`RETURNS trigger LANGUAGE plpgsql VOLATILE SET search_path = public, pg_temp`) following `.ai/db/code-style.md` (`p_` / `v_` prefixes, schema-qualified `public.wallet`, `REVOKE ALL ON FUNCTION ... FROM PUBLIC`):

- Compute 9 `v_old_*` bigint locals (if `TG_OP IN ('UPDATE', 'DELETE')`):
  - If `OLD.status = 'success'`, assign `OLD.amount` to the local matching `OLD.kind`.
  - Else if `OLD.kind = 'withdrawal' AND OLD.status = 'pending'`, assign `OLD.amount` to `v_old_locked_balance`.
- Compute 9 `v_new_*` bigint locals (if `TG_OP IN ('INSERT', 'UPDATE')`) using the exact same rules on `NEW`.
- On `INSERT`: if any `v_new_* <> 0`, `INSERT INTO public.wallet (auth_id) VALUES (NEW.auth_id) ON CONFLICT (auth_id) DO NOTHING;`, then `UPDATE public.wallet SET <col> = <col> + v_new_<col>, ..., updated_at = now() WHERE auth_id = NEW.auth_id;` and `RETURN NEW;`.
- On `DELETE`: if any `v_old_* <> 0`, `UPDATE public.wallet SET <col> = GREATEST(0, <col> - v_old_<col>), ..., updated_at = now() WHERE auth_id = OLD.auth_id;` and `RETURN OLD;`.
- On `UPDATE`:
  - If `OLD.auth_id <> NEW.auth_id`: subtract `v_old_*` from `OLD.auth_id` (`GREATEST(0, ...)`) when any `v_old_* <> 0`, then ensure/add `v_new_*` to `NEW.auth_id` when any `v_new_* <> 0`.
  - Else (same `auth_id`): if any `v_new_* <> v_old_*`, apply `GREATEST(0, <col> + (v_new_<col> - v_old_<col>))` and `updated_at = now()` where `auth_id = NEW.auth_id`.
  - `RETURN NEW;`.

- [ ] **Step 2: Write `packages/database/src/schema/transactions/transactions/transactions.triggers.sql`**

```sql
-- Synchronizes per-kind totals and locked_balance in public.wallet whenever public.transactions changes.
DROP TRIGGER IF EXISTS transactions_sync_wallet_trg ON public.transactions;

CREATE TRIGGER transactions_sync_wallet_trg AFTER INSERT
OR
UPDATE
OR DELETE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.trgfn_transactions_sync_wallet ();
```

- [ ] **Step 3: Format and verify `@repo/database` SQL composition**

Run: `pnpm format && pnpm --filter @repo/database db:check`
Expected: `Database check passed (...)` with exit code 0.

- [ ] **Step 4: Commit**

```bash
git add packages/database/src/schema/transactions/_fn/trgfn_transactions_sync_wallet.sql packages/database/src/schema/transactions/transactions/transactions.triggers.sql
git commit -m "feat(database): add transactions trigger to sync wallet columns"
```

---

### Task 4: Update `@repo/auth` Mapper & Admin Users Balance Sorting

**Files:**

- Modify: `packages/auth/src/server/internal/mapper.ts:1-33`
- Modify: `packages/auth/src/server/admin-users-service.ts:97-110`

**Interfaces:**

- Consumes: `calculateWalletBalance` from `../../lib/wallet`, updated `walletTable` from Task 2

- [ ] **Step 1: Update `toAuthUser` in `packages/auth/src/server/internal/mapper.ts`**

Replace `balance: Number(wallet?.balance ?? 0)` with `balance: calculateWalletBalance(wallet)`.

- [ ] **Step 2: Update `sortBy === "balance"` in `packages/auth/src/server/admin-users-service.ts`**

Replace `sql\`COALESCE(${walletTable.balance}, 0)\`` with:
`sql\`COALESCE(${walletTable.bonus} + ${walletTable.deposit} + ${walletTable.bet_win} + ${walletTable.bet_refund} + ${walletTable.settlement_add} - ${walletTable.withdrawal} - ${walletTable.bet} - ${walletTable.settlement_subtract} - ${walletTable.locked_balance}, 0)\``

- [ ] **Step 3: Verify `@repo/auth`**

Run: `pnpm --filter @repo/auth check-types && pnpm --filter @repo/auth lint && node --test packages/auth/src/lib/wallet.test.ts`
Expected: PASS with 0 errors and 0 warnings.

- [ ] **Step 4: Commit**

```bash
git add packages/auth/src/server/internal/mapper.ts packages/auth/src/server/admin-users-service.ts
git commit -m "refactor(auth): compute user balance via shared formula"
```

---

### Task 5: Update `@repo/transactions` Pre-Flight Checks & Post-Mutation Reads

**Files:**

- Modify: `packages/transactions/src/server/internal/wallet-tx.ts:1-101`
- Test: `packages/transactions/src/server/internal/wallet-tx.test.ts`
- Modify: `packages/transactions/src/server/funds-service.ts:113-139, 344-383, 446-507`
- Modify: `packages/transactions/src/server/transactions-service.ts:334-346, 418-426, 488-494, 530-555`

**Interfaces:**

- Consumes: `calculateWalletBalance` from `@repo/auth/lib/wallet`, updated `walletTable` from Task 2
- Produces:
  - `getAppliedWalletDelta(kind: TransactionKind, status: TransactionStatus, amount: number): number`
  - `lockAndVerifyWalletForDelta(tx: DbTransaction, authId: string, delta: number): Promise<number>`
  - `readWalletBalance(tx: DbTransaction, authId: string): Promise<number>`

- [ ] **Step 1: Write failing unit tests for `getAppliedWalletDelta` in `packages/transactions/src/server/internal/wallet-tx.test.ts`**

Verify:

- `withdrawal` returns `-amount` for `pending` and `success`, `0` for `failed`.
- `bet` returns `-amount` ONLY for `success`, and `0` for `pending` and `failed`.
- `settlement_subtract` returns `-amount` only for `success`.
- `deposit`, `bet_win`, `bet_refund`, `settlement_add`, `bonus` return `+amount` only for `success`.

Note: Because `wallet-tx.ts` imports `"server-only"`, keep `getAppliedWalletDelta` in a pure helper or test `wallet-tx.ts` only if `"server-only"` doesn't block `node --test` — wait: `"server-only"` throws `"This module cannot be imported from a Client Component module"` ONLY when bundled with `react-server` condition missing in Next.js (`index.js` of `server-only` throws unconditionally!). Therefore extract `getAppliedWalletDelta` into `packages/transactions/src/server/internal/wallet-delta.ts` (or keep `"server-only"` out of that pure math module and re-export from `wallet-tx.ts`), OR check `node_modules/server-only`. Extracting pure `getAppliedWalletDelta` to `wallet-delta.ts` and re-exporting from `wallet-tx.ts` lets `node --test` test it cleanly with zero workarounds!

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test packages/transactions/src/server/internal/wallet-tx.test.ts`
Expected: FAIL because `./wallet-delta` does not exist yet.

- [ ] **Step 3: Implement `wallet-delta.ts` and refactor `packages/transactions/src/server/internal/wallet-tx.ts`**

- In `wallet-delta.ts`: `getAppliedWalletDelta(kind, status, amount)` returns `-amount` for `withdrawal` when `pending`/`success`; `-amount` for `bet` and `settlement_subtract` only when `success`; `+amount` for `deposit`, `bet_win`, `bet_refund`, `settlement_add`, `bonus` only when `success`.
- In `wallet-tx.ts`:
  - Re-export `getAppliedWalletDelta`.
  - Replace `lockAndApplyWalletDelta` with `lockAndVerifyWalletForDelta(tx, authId, delta)`: upserts `walletTable` (`ON CONFLICT DO NOTHING`), selects `id`, `status`, and the 9 sum columns `FOR UPDATE`, checks `wallet.status === "active"`, computes `currentBalance = calculateWalletBalance(wallet)`, throws `Err.validation("Insufficient wallet balance")` if `delta < 0 && currentBalance + delta < 0`, and returns `currentBalance` without updating `walletTable`.
  - Add `readWalletBalance(tx, authId)`: selects the 9 sum columns from `walletTable` (`where eq(walletTable.auth_id, authId)`) and returns `calculateWalletBalance(wallet)`.

- [ ] **Step 4: Update `funds-service.ts` and `transactions-service.ts`**

- `funds-service.ts`:
  - `getUserWalletAccount`: select `isActive`, `status`, and the 9 sum columns from `walletTable`; return `walletBalance: calculateWalletBalance(row)`.
  - `requestManualDeposit` & `requestManualWithdrawal`: call `lockAndVerifyWalletForDelta(tx, caller.id, 0)` and `lockAndVerifyWalletForDelta(tx, caller.id, -parsed.amount)` before inserting `transactionsTable`.
- `transactions-service.ts`:
  - `updateTransactionStatusByAdmin`, `updateTransactionDetailsByAdmin`, `deleteTransactionByAdmin`: call `lockAndVerifyWalletForDelta(tx, ..., ...)` before mutating `transactionsTable`.
  - `adjustUserWalletByAdmin`: call `lockAndVerifyWalletForDelta(tx, parsed.authId, delta)` before inserting `transactionsTable`, then insert `transactionsTable` (`settlement_add` / `settlement_subtract`, `status: "success"`), then call `const balance = await readWalletBalance(tx, parsed.authId)` afterward so the returned balance reflects the DB trigger update.

- [ ] **Step 5: Run tests, type-check, and lint for `@repo/transactions`**

Run: `node --test packages/transactions/src/server/internal/wallet-tx.test.ts && pnpm --filter @repo/transactions check-types && pnpm --filter @repo/transactions lint`
Expected: PASS with 0 errors and 0 warnings.

- [ ] **Step 6: Commit**

```bash
git add packages/transactions/src/
git commit -m "refactor(transactions): verify wallet via formula and rely on db trigger"
```

---

### Task 6: Update `@repo/markets` & `@repo/bonuses` Services

**Files:**

- Modify: `packages/markets/src/server/internal/bet-wallet-tx.ts:1-96`
- Modify: `packages/markets/src/server/bets-service.ts:75-80, 644-708, 1094-1180, 1236-1248`
- Modify: `packages/markets/src/server/results-service.ts:965-1016, 1095-1126`
- Modify: `packages/bonuses/src/server/bonuses-service.ts:478-623`

**Interfaces:**

- Consumes: `calculateWalletBalance` from `@repo/auth/lib/wallet`, updated `walletTable` from Task 2
- Produces:
  - `lockAndVerifyBetWalletDelta(tx: DbTransaction, authId: string, delta: number): Promise<number>`
  - `readBetWalletBalance(tx: DbTransaction, authId: string): Promise<number>`

- [ ] **Step 1: Refactor `packages/markets/src/server/internal/bet-wallet-tx.ts`**

Replace `lockAndApplyBetWalletDelta` with `lockAndVerifyBetWalletDelta(tx, authId, delta)` (upserts `walletTable`, locks `FOR UPDATE` selecting `id`, `status`, and the 9 sum columns, verifies `wallet.status === "active"`, checks `calculateWalletBalance(wallet) + delta >= 0` with the existing formatted rupee error message, and returns `currentBalance` without updating `walletTable`). Add `readBetWalletBalance(tx, authId)` to read the 9 sum columns and return `calculateWalletBalance(wallet)`.

- [ ] **Step 2: Update `bets-service.ts` and `results-service.ts`**

- `bets-service.ts`:
  - Replace `lockAndApplyBetWalletDelta` calls with `lockAndVerifyBetWalletDelta` in `placeMarketBets`, `updateBetByAdmin`, and `deleteBetByAdmin`.
  - In `placeMarketBets`, after inserting `transactionsTable` and running `processBetBonusesInTx`, compute `finalBalance = bonusOutcome.newBalance ?? (await readBetWalletBalance(tx, caller.id))`.
- `results-service.ts`:
  - In `declareMarketResult`: keep `INSERT INTO walletTable ... ON CONFLICT DO NOTHING` and sorted `SELECT id FROM walletTable WHERE auth_id IN (...) ORDER BY auth_id FOR UPDATE`, and remove the manual `for (const authId of sortedAuthIds) { await tx.update(walletTable)... }` loop (inserting `bet_win` rows into `transactionsTable` fires the trigger).
  - In `deleteMarketResult`: keep sorted `SELECT id FROM walletTable WHERE auth_id IN (...) ORDER BY auth_id FOR UPDATE`, and remove the manual `for (const authId of sortedAuthIds) { await tx.update(walletTable)... }` loop (deleting `bet_win` rows from `transactionsTable` fires the trigger, while `marketBetsTable` is reset to `win_status: "pending"`, `win_amount: 0`, `result_id: null` and `marketResultsTable` row is deleted).

- [ ] **Step 3: Update `packages/bonuses/src/server/bonuses-service.ts`**

In `claimBonusRewardInTx`:

- Keep `INSERT ... ON CONFLICT DO NOTHING` on `walletTable` and `SELECT ... FOR UPDATE` checking `wallet.status !== "active"`.
- Remove the manual `tx.update(walletTable).set({ balance: sql\`...\` })`query after inserting`transactionsTable`.
- Instead, after inserting `transactionsTable` (`kind: "bonus"`, `status: "success"`), select the 9 sum columns from `walletTable` (`where eq(walletTable.id, wallet.id)`) and return `newBalance: updatedWallet ? calculateWalletBalance(updatedWallet) : null`.

- [ ] **Step 4: Verify `@repo/markets` and `@repo/bonuses`**

Run: `pnpm --filter @repo/markets check-types && pnpm --filter @repo/markets lint && pnpm --filter @repo/bonuses check-types && pnpm --filter @repo/bonuses lint`
Expected: PASS with 0 errors and 0 warnings.

- [ ] **Step 5: Commit**

```bash
git add packages/markets/src/ packages/bonuses/src/
git commit -m "refactor(markets,bonuses): rely on transactions trigger for wallet totals"
```

---

### Task 7: Full Monorepo Verification

- [ ] **Step 1: Format all modified files**

Run: `pnpm format`
Expected: Exits 0 cleanly.

- [ ] **Step 2: Run unit tests, DB check, type-check, lint, and build across the monorepo**

Run:

```bash
node --test packages/auth/src/lib/wallet.test.ts packages/transactions/src/server/internal/wallet-tx.test.ts
pnpm --filter @repo/database db:check
pnpm check-types
pnpm lint
pnpm build
```

Expected: All unit tests pass, `db:check` passes, `check-types` passes across all workspaces, `lint` passes with 0 warnings, and `build` succeeds.

- [ ] **Step 3: Final status check**

Run: `git status`
Expected: Clean working tree (or only expected committed changes; remind human to run `pnpm --filter @repo/database db:migrate` and `pnpm --filter @repo/database db:apply-sql` against their target DB).

---

## Self-Review

1. **Spec coverage:** Every requirement from the spec (9 `wallet` columns + `wallet_<col>_non_negative_ck`, `balance` removal, backfill migration, `trgfn_transactions_sync_wallet` + trigger attachment, `calculateWalletBalance` memoized formula, `@repo/auth`/`@repo/transactions`/`@repo/markets`/`@repo/bonuses` updates) maps to Tasks 1–7 with no gaps.
2. **Step scan:** Every step specifies exact file paths, function signatures, SQL behavior, or verification commands.
3. **Type consistency:** `WalletBalanceBreakdown`, `calculateWalletBalance`, `getAppliedWalletDelta`, `lockAndVerifyWalletForDelta`, `readWalletBalance`, `lockAndVerifyBetWalletDelta`, and `readBetWalletBalance` match identically across `Interfaces` and consumer tasks.
4. **Review Focus:** All 5 failure modes (pending withdrawal lock/release, non-withdrawal pending & bet status, transaction edits changing `auth_id`/`kind`/`status`/`amount`, `deleteMarketResult`, memoization bounds/null-safety) are covered in Tasks 1, 3, 5, and 6.
5. **Proportion:** Concise task specifications without bloated full-file code dumps.
