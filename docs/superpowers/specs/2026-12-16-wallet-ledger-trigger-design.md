# Wallet Ledger Columns & Transaction Trigger Design

**Date:** 2026-12-16
**Scope:** `@repo/database`, `@repo/auth`, `@repo/transactions`, `@repo/markets`, `@repo/bonuses` (and downstream type/lint verification in `apps/main`, `apps/admin`, `apps/mobile`).

## Intent & Why

Currently `public.wallet` stores a single mutable `balance` column updated manually by four different backend services (`wallet-tx`, `bet-wallet-tx`, `results-service`, `bonuses-service`). That design makes it hard to audit per-category totals directly on the wallet row and creates risk of drift if any code path or manual SQL edit updates `transactions` without updating `wallet`.

This design replaces `wallet.balance` with per-`transaction_kind` sum columns plus `locked_balance`, keeps them automatically synchronized via a PostgreSQL trigger on `public.transactions` (`INSERT`, `UPDATE`, `DELETE`), and computes user balance through one shared, memoized TypeScript formula.

## Goals, Non-Goals, Anti-Goals

- **Goals:**
  - Replace `wallet.balance` with 9 `bigint` (`NOT NULL DEFAULT 0`) columns: `deposit`, `withdrawal`, `bet`, `bet_win`, `bet_refund`, `settlement_add`, `settlement_subtract`, `bonus`, and `locked_balance`.
  - Keep `locked_balance` synchronized with pending withdrawals (`kind = 'withdrawal' AND status = 'pending'`) and each kind column synchronized with `status = 'success'` transactions via a PostgreSQL trigger on `public.transactions`.
  - Provide a shared, memoized formula:
    `bonus + deposit + bet_win + bet_refund + settlement_add - withdrawal - bet - settlement_subtract - locked_balance`
  - Refactor backend services to stop mutating wallet sum columns manually, keep `FOR UPDATE` locking and pre-flight checks (`wallet.status === 'active'`, sufficient balance for debits), and read the trigger-updated wallet row after `transactions` mutations when returning new balances.
  - Backfill existing `wallet` rows from `public.transactions` in the Drizzle migration before dropping `balance`.
- **Non-Goals:**
  - Adding a refresh button to `/funds` in `apps/main` (explicitly skipped).
  - Adding per-kind UI breakdown cards or changing `AuthUser` / `UserFundsInitialData` response shapes beyond keeping `balance` / `walletBalance` accurate.
  - Executing `db:migrate` or `db:apply-sql` against a shared database (run by human/CI per `.ai/db/migrations.md`).
- **Anti-Goals:**
  - Updating wallet sum columns in both TypeScript and the DB trigger (would double-count).
  - Adding a `CHECK (... >= 0)` constraint on the net balance formula (admin `deleteMarketResult` after a player has withdrawn winnings must be allowed to produce a negative net balance without crashing).

## Approaches Considered

1. **DB trigger owns all `wallet` sum updates; TS services do pre-flight locking/validation and post-mutation reads (Selected)**
   - *Pros:* Single source of truth for wallet math; works for app transactions, admin edits/deletions, bulk result payouts/deletions, and direct SQL changes; zero drift between `transactions` and `wallet`.
   - *Cons:* Services that previously updated `wallet.balance` before inserting `transactions` must reorder to read the wallet balance after the `transactions` mutation fires the trigger.
2. **Service-layer updates without a trigger**
   - *Pros:* Keeps all math in TypeScript.
   - *Cons:* Fragile across 4+ service modules, misses direct SQL edits, and contradicts the requirement for automatic CRUD synchronization.
3. **PostgreSQL `GENERATED ALWAYS AS (...) STORED` `balance` column on `wallet`**
   - *Pros:* Allows indexing/sorting directly on a stored column.
   - *Cons:* Keeps a stored balance column on `wallet` instead of removing it and computing via the shared memoized TypeScript formula.

## Detailed Design

### 1. Database Schema (`packages/database`)

- **`packages/database/src/schema/auth/wallet/wallet.table.ts`**:
  - Remove `balance` and `wallet_balance_non_negative_ck`.
  - Add 9 `t.bigint({ mode: "number" }).default(0).notNull()` columns:
    - `deposit`
    - `withdrawal`
    - `bet`
    - `bet_win`
    - `bet_refund`
    - `settlement_add`
    - `settlement_subtract`
    - `bonus`
    - `locked_balance`
  - Add individual non-negative check constraints for each column (`wallet_<col>_non_negative_ck`: `>= 0`).
- **`packages/database/src/schema/auth/wallet/wallet.zod.ts`**:
  - Replace `balance` validation with `z.number().int().min(0)` for all 9 columns in `walletInsertSchema` and `walletUpdateSchema`.
- **`packages/database/src/schema/auth/wallet/wallet.errors.ts`**:
  - Remove `wallet_balance_non_negative_ck` and register all 9 `wallet_<col>_non_negative_ck` constraint names (`code: "INVALID_WALLET_TOTAL"`, `kind: "validation"`).
- **Drizzle Migration (`packages/database/drizzle/`)**:
  - Generated/customized migration adds the 9 columns (`DEFAULT 0 NOT NULL`) and 9 check constraints, inserts missing `wallet` rows for any `auth_id` present in `public.transactions`, backfills all 9 columns by aggregating `public.transactions` (`status = 'success'` by `kind`, and `kind = 'withdrawal' AND status = 'pending'` into `locked_balance`), and then drops `wallet_balance_non_negative_ck` and `balance` (`-- DESTRUCTIVE:` header).

### 2. PostgreSQL Trigger (`packages/database`)

- **Function (`packages/database/src/schema/transactions/_fn/trgfn_transactions_sync_wallet.sql`)**:
  - `CREATE OR REPLACE FUNCTION public.trgfn_transactions_sync_wallet() RETURNS trigger LANGUAGE plpgsql VOLATILE SET search_path = public, pg_temp`
  - `REVOKE ALL ON FUNCTION public.trgfn_transactions_sync_wallet() FROM PUBLIC;`
  - For a given transaction row `(kind, status, amount)`:
    - If `status = 'success'`, it contributes `amount` to the column matching `kind` (`deposit`, `withdrawal`, `bet`, `bet_win`, `bet_refund`, `settlement_add`, `settlement_subtract`, or `bonus`).
    - If `kind = 'withdrawal' AND status = 'pending'`, it contributes `amount` to `locked_balance`.
    - All other `(kind, status)` pairs (e.g. `failed`, or `pending` deposit) contribute `0`.
  - On `INSERT`: ensure `public.wallet` row exists for `NEW.auth_id` (`ON CONFLICT (auth_id) DO NOTHING`), then add `NEW` contributions when any are non-zero.
  - On `DELETE`: subtract `OLD` contributions from `OLD.auth_id` using `GREATEST(0, col - old_val)` when any are non-zero.
  - On `UPDATE`:
    - If `OLD.auth_id = NEW.auth_id`: apply `GREATEST(0, col + (new_val - old_val))` whenever any net delta is non-zero.
    - If `OLD.auth_id <> NEW.auth_id`: subtract `OLD` from `OLD.auth_id` (clamped with `GREATEST(0, ...)`) and ensure/add `NEW` to `NEW.auth_id`.
  - Updates `updated_at = now()` whenever a wallet row is modified.
- **Trigger (`packages/database/src/schema/transactions/transactions/transactions.triggers.sql`)**:
  - `DROP TRIGGER IF EXISTS transactions_sync_wallet_trg ON public.transactions;`
  - `CREATE TRIGGER transactions_sync_wallet_trg AFTER INSERT OR UPDATE OR DELETE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.trgfn_transactions_sync_wallet();`

### 3. Shared Memoized Balance Formula (`@repo/auth`)

- **File:** `packages/auth/src/lib/wallet.ts` (client- and server-safe, exposed via existing `"./lib/*": "./src/lib/*.ts"` export in `packages/auth/package.json`).
- **Types & Functions:**
  - `WalletBalanceBreakdown`: numeric fields `deposit`, `withdrawal`, `bet`, `bet_win`, `bet_refund`, `settlement_add`, `settlement_subtract`, `bonus`, `locked_balance`.
  - `calculateWalletBalance(wallet?: Partial<WalletBalanceBreakdown> | null): number`:
    - Computes `bonus + deposit + bet_win + bet_refund + settlement_add - withdrawal - bet - settlement_subtract - locked_balance` (defaulting missing/null fields to `0` and coercing via `Number(...) || 0`).
    - Memoized with:
      1. A `WeakMap<object, number>` keyed by the `wallet` object reference (assuming immutable row objects from Drizzle/React state, zero leak).
      2. A bounded `Map<string, number>` (max 512 entries, evicting oldest key on overflow) keyed by the 9-number tuple so repeated calls with freshly constructed objects having identical totals also hit cache without unbounded memory growth.
  - Note: If a caller mutates a wallet object in place, `WeakMap` would return the old cached value; all Drizzle rows and DTOs are fresh objects, and a short JSDoc note will document immutability.

### 4. Backend Service Updates

- **`@repo/auth`**:
  - `packages/auth/src/server/internal/mapper.ts`: `toAuthUser` computes `balance: calculateWalletBalance(wallet)`.
  - `packages/auth/src/server/admin-users-service.ts`: `listUsersForAdmin` sorting by `"balance"` orders by `COALESCE(${walletTable.bonus} + ${walletTable.deposit} + ${walletTable.bet_win} + ${walletTable.bet_refund} + ${walletTable.settlement_add} - ${walletTable.withdrawal} - ${walletTable.bet} - ${walletTable.settlement_subtract} - ${walletTable.locked_balance}, 0)`.
- **`@repo/transactions`**:
  - `packages/transactions/src/server/funds-service.ts`: `getUserWalletAccount` selects the 9 wallet columns and returns `walletBalance: calculateWalletBalance(row)`.
  - `packages/transactions/src/server/internal/wallet-tx.ts`:
    - Update `getAppliedWalletDelta(kind, status, amount)` so `withdrawal` applies `-amount` on `pending` or `success`, while `bet` applies `-amount` only on `success` (matching the DB trigger, where only `withdrawal` + `pending` writes to `locked_balance`).
    - `lockAndVerifyWalletForDelta(tx, authId, delta)`: upserts `walletTable` row (`ON CONFLICT DO NOTHING`), locks `FOR UPDATE`, checks `wallet.status === 'active'`, computes `currentBalance = calculateWalletBalance(wallet)`, throws `Err.validation("Insufficient wallet balance")` if `delta < 0 && currentBalance + delta < 0`. Does NOT update wallet columns.
    - `readWalletBalance(tx, authId)`: selects the 9 columns and returns `calculateWalletBalance(wallet)`.
  - `packages/transactions/src/server/transactions-service.ts` & `funds-service.ts`:
    - Call `lockAndVerifyWalletForDelta` before mutating `transactionsTable`.
    - In `adjustUserWalletByAdmin`, read `readWalletBalance(tx, parsed.authId)` *after* inserting the `transactionsTable` row so the returned balance reflects the trigger update.
    - *(Builder call)* Keep `currentBalance + delta < 0` blocked in `lockAndVerifyWalletForDelta` for `transactions-service.ts` (`updateTransactionStatusByAdmin`, `updateTransactionDetailsByAdmin`, `deleteTransactionByAdmin`, `adjustUserWalletByAdmin`) and `funds-service.ts`, matching existing behavior, while `deleteMarketResult` in `@repo/markets` allows net balance to go negative on result reversal.
- **`@repo/markets`**:
  - `packages/markets/src/server/internal/bet-wallet-tx.ts`:
    - `lockAndVerifyBetWalletDelta(tx, authId, delta)`: locks `FOR UPDATE`, checks `wallet.status === 'active'`, checks `calculateWalletBalance(wallet) + delta >= 0` with the same formatted rupee error message, does NOT update wallet columns.
    - `readBetWalletBalance(tx, authId)`: selects the 9 columns and returns `calculateWalletBalance(wallet)`.
  - `packages/markets/src/server/bets-service.ts`:
    - `placeMarketBets`: calls `lockAndVerifyBetWalletDelta(tx, caller.id, -totalAmount)` before inserting bets/transactions, runs `processBetBonusesInTx`, and reads `finalBalance = bonusOutcome.newBalance ?? await readBetWalletBalance(tx, caller.id)` after inserts.
    - `updateBetByAdmin` & `deleteBetByAdmin`: keep `lockAndVerifyBetWalletDelta` pre-checks before inserting/updating `transactionsTable`.
  - `packages/markets/src/server/results-service.ts`:
    - `declareMarketResult`: keep `INSERT ... ON CONFLICT DO NOTHING` + sorted `SELECT id FROM walletTable WHERE auth_id IN (...) ORDER BY auth_id FOR UPDATE` (deadlock prevention), remove the manual `UPDATE walletTable` loop (inserting `bet_win` `transactionsTable` rows triggers `trgfn_transactions_sync_wallet`).
    - `deleteMarketResult`: keep sorted `FOR UPDATE` lock on `walletTable` for `sortedAuthIds`, remove the manual `UPDATE walletTable` loop (deleting `bet_win` `transactionsTable` rows triggers `trgfn_transactions_sync_wallet`).
- **`@repo/bonuses`**:
  - `packages/bonuses/src/server/bonuses-service.ts`:
    - `claimBonusRewardInTx`: keep `INSERT ... ON CONFLICT DO NOTHING` + `SELECT ... FOR UPDATE` + `wallet.status !== 'active'` check, remove the manual `UPDATE walletTable` query, and after inserting the `bonus` transaction select the 9 columns from `walletTable` to return `newBalance: calculateWalletBalance(updatedWallet)`.

## Left to the Builder

- Exact Drizzle migration filename generated by `drizzle-kit generate` (or custom SQL migration adjustments if Kit generates separate `DROP`/`ADD` statements before backfill).
- Unit tests for `calculateWalletBalance` (formula accuracy, null/partial defaults, WeakMap/bounded cache hits, negative results).
- Verification via `pnpm --filter @repo/database db:check`, `pnpm format`, `pnpm check-types`, `pnpm lint`, and `pnpm build`.

