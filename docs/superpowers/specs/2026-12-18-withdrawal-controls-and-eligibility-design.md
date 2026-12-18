# Withdrawal Controls & Eligibility Design

**Date:** 2026-12-18
**Scope:** `@repo/database`, `@repo/settings`, `@repo/auth`, `@repo/transactions`, `apps/admin`, `apps/main`

## Intent & Why

Add granular admin withdrawal controls (per-wallet and website-wide) and enforce three clear player eligibility requirements before allowing a withdrawal request, with actionable feedback and direct WhatsApp support when blocked or ineligible.

## Goals, Non-Goals, Anti-Goals

- **Goals:**
  - Add `is_withdrawal_enabled` (`boolean NOT NULL DEFAULT true`) to `public.wallet`, exposed on `AuthUser` and `UserFundsInitialData`, and toggleable by admins per user in `apps/admin`.
  - Add global `withdrawal_enabled` (`boolean`, default `true`, category `"finance"`, `isPublic: true`) to `PRECONFIGURED_SETTINGS` so it is configurable in `admin/settings`.
  - Keep the **Withdraw** button on `/funds` clickable even when withdrawals are disabled globally or per-user, and show a single-line block message (indicating whether it is blocked for that user or across the whole website) plus a direct WhatsApp support chat button inside [withdrawal-modal.tsx](file:///Users/arman/Arman/Work/clients/royal-kalyan/royal_kalyan/apps/main/src/features/funds/components/withdrawal-modal.tsx).
  - Enforce three withdrawal eligibility conditions on both server (`requestManualWithdrawal`) and client (`WithdrawalModal`):
    1. `walletBalance >= minWithdrawalRupees`
    2. `wallet.deposit > 0` (at least one approved deposit)
    3. `wallet.bet > 0` (at least one placed bet, regardless of win/loss or result declaration)
  - When any eligibility condition is unmet, show all three conditions with pass/fail status in the withdrawal dialog alongside a direct WhatsApp support button.
- **Non-Goals:**
  - Applying `db:migrate` to a shared database (per `.ai/db/migrations.md`; local DB application only if explicitly requested).
  - Changing `apps/mobile` (mobile app has no `/funds` route currently).
  - Changing deposit eligibility rules.
- **Anti-Goals:**
  - Client-only enforcement (every control and eligibility rule must be enforced inside `requestManualWithdrawal` on the server as well).
  - Disabling the Withdraw button in `FundsActionButtons` when `withdrawal_enabled` or `is_withdrawal_enabled` is false (users must be able to click Withdraw to see why it is blocked and reach WhatsApp support).

## Approaches Considered

1. **Wallet column + `PRECONFIGURED_SETTINGS` + server-enforced `requestManualWithdrawal` + state-driven `WithdrawalModal` (Selected)**
   - *Pros:* Uses existing `wallet.deposit` and `wallet.bet` columns with zero extra transaction queries, automatically renders the global toggle in `admin/settings`, mirrors `ChangeUserWalletStatusDialog` for per-user admin control, and enforces all checks atomically inside `requestManualWithdrawal`.
   - *Cons:* Requires passing `isWithdrawalEnabled`, `hasDeposited`, and `hasPlayedBet` through `getUserWalletAccount` / `UserFundsInitialData` / `AuthUser` and refreshing them on `FundsView.refreshAll()`.
2. **Query `transactions` directly on `/funds` and `requestManualWithdrawal`**
   - *Pros:* No reliance on `wallet` sum columns.
   - *Cons:* Redundant DB scans on `transactions` when `wallet` already maintains `deposit` and `bet` via `transactions_sync_wallet_trg`.

## Detailed Design

### 1. Database Schema & Migration (`@repo/database`)

- **`packages/database/src/schema/auth/wallet/wallet.table.ts`**:
  - Add `is_withdrawal_enabled: t.boolean().default(true).notNull()` (after `status`, per `.ai/db/code-style.md` boolean `is_` naming).
- **`packages/database/src/schema/auth/wallet/wallet.zod.ts`**:
  - No manual schema change needed beyond `createSelectSchema` / `createInsertSchema` / `createUpdateSchema` picking up `is_withdrawal_enabled` (defaulting to `true`).
- **Drizzle Migration (`packages/database/drizzle/`)**:
  - Generate `add_wallet_is_withdrawal_enabled` adding `ALTER TABLE "wallet" ADD COLUMN "is_withdrawal_enabled" boolean DEFAULT true NOT NULL;`.

### 2. Global Setting (`@repo/settings`)

- **`packages/settings/src/registry.ts`**:
  - Add under `// Finance`:
    - `slug: "withdrawal_enabled"`
    - `label: "Withdrawal Enabled"`
    - `description: "Controls whether players can submit withdrawal requests across the website."`
    - `useCase: "Turn this OFF to pause all player withdrawals site-wide while keeping deposits and betting active."`
    - `defaultValue: true`
    - `valueType: "boolean"`
    - `category: "finance"`
    - `isPublic: true`

### 3. Auth & Admin User Controls (`@repo/auth`, `apps/admin`)

- **`packages/auth/src/types/index.ts` & `packages/auth/src/server/internal/mapper.ts`**:
  - Add `readonly isWithdrawalEnabled: boolean` to `AuthUser`, populated via `wallet?.is_withdrawal_enabled ?? true` in `toAuthUser`.
- **`packages/auth/src/schemas/index.ts` & `packages/auth/src/server/admin-users-service.ts`**:
  - Add `adminUpdateWalletWithdrawalSchema` (`{ id: uuid, isWithdrawalEnabled: boolean }`, `.strict()`).
  - Add `updateUserWithdrawalByAdmin(caller, input)` (upserts `walletTable` setting `is_withdrawal_enabled`, returns `getUserByIdForAdmin`).
  - Export `updateUserWithdrawalByAdmin` from `@repo/auth/server` and `adminUpdateWalletWithdrawalSchema` from `@repo/auth/schemas`.
- **`apps/admin`**:
  - Add `updateUserWithdrawalAction` in `apps/admin/src/features/admin/users/actions/admin-users.actions.ts`.
  - Update `UserProfileTab` (`apps/admin/src/features/admin/users/components/user-profile-tab.tsx`) to display a `Withdrawals` status badge (`Enabled` / `Disabled`) and an `Enable Withdrawals` / `Disable Withdrawals` action button.
  - Add `ChangeUserWithdrawalAccessDialog` in `user-detail-modals.tsx` and wire it in `user-details-view.tsx` (matching `ChangeUserWalletStatusDialog`).

### 4. Transactions & Withdrawal Enforcement (`@repo/transactions`)

- **`packages/transactions/src/types/index.ts`**:
  - Extend `UserFundsSettings` with:
    - `withdrawalEnabled: boolean`
    - `whatsappNumber: string`
    - `whatsappLink: string`
  - Extend `UserFundsInitialData` with:
    - `isWithdrawalEnabled: boolean`
    - `hasDeposited: boolean`
    - `hasPlayedBet: boolean`
- **`packages/transactions/src/server/funds-service.ts`**:
  - `getUserFundsSettings`: read `withdrawal_enabled` (default `true` via `bySlug.get("withdrawal_enabled") !== false`), `whatsapp_number`, and `whatsapp_link`.
  - `getUserWalletAccount`: also select `isWithdrawalEnabled: walletTable.is_withdrawal_enabled` and return:
    - `isWithdrawalEnabled: row.isWithdrawalEnabled ?? true`
    - `hasDeposited: Number(row.deposit ?? 0) > 0`
    - `hasPlayedBet: Number(row.bet ?? 0) > 0`
  - `getUserFundsInitialData`: include `isWithdrawalEnabled`, `hasDeposited`, `hasPlayedBet`.
  - `requestManualWithdrawal`:
    1. If `!settings.withdrawalEnabled`, throw `Err.forbidden("Withdrawals are temporarily disabled across the website.")`.
    2. Inside transaction (after locking wallet row `FOR UPDATE`), read `wallet.is_withdrawal_enabled`, `wallet.deposit`, `wallet.bet`, and `currentBalance = calculateWalletBalance(wallet)`:
       - If `!wallet.is_withdrawal_enabled`, throw `Err.forbidden("Withdrawals are disabled for your account.")`.
       - If `currentBalance < settings.minWithdrawalRupees`, throw `Err.validation(...)`.
       - If `Number(wallet.deposit) <= 0`, throw `Err.validation("At least one successful deposit is required before withdrawing.")`.
       - If `Number(wallet.bet) <= 0`, throw `Err.validation("Place at least one bet before requesting a withdrawal.")`.
       - Keep existing `amount < minWithdrawalRupees`, `amount > maxDailyWithdrawalRupees`, daily limit, and `currentBalance >= amount` checks.
- **`apps/main/src/features/funds/actions/funds.actions.ts`**:
  - Return `isWithdrawalEnabled`, `hasDeposited`, `hasPlayedBet` in `getFundsSummaryAction` (and `isWithdrawalEnabled` in `requestManualWithdrawalAction` if useful, or `FundsView.refreshAll` uses `getFundsSummaryAction`).

### 5. User Funds UI & WhatsApp Support (`apps/main`, `@repo/common`)

- **Shared WhatsApp href helper**:
  - Extract `buildWhatsAppHref(link?: string, phone?: string, message?: string): string` (with optional `?text=` / `&text=` prefill or plain chat URL) so both `SupportView` (`packages/common`) and `WithdrawalModal` (`apps/main`) share one implementation (e.g., `@repo/common/lib/whatsapp` or `@repo/transactions/utils`). Wait: `packages/common` depends on `@repo/ui`, whereas `apps/main` already depends on `@repo/common`. Putting `buildWhatsAppHref` in `packages/common/src/lib/whatsapp.ts` (or `packages/transactions/src/utils/index.ts`) avoids adding new package dependencies (`apps/main` imports from `@repo/common` and `@repo/transactions`).
- **`apps/main/src/features/funds/components/funds-action-buttons.tsx`**:
  - Separate deposit disabling (`isLocked || isAccountLocked || isWalletFrozen`) from withdrawal disabling (`isLocked || isAccountLocked || isWalletFrozen` still disables if account/wallet is frozen or maintenance mode is on, while `isWithdrawalBlocked` = `!settings.withdrawalEnabled || !isWithdrawalEnabled` does **not** disable the button so users can click **Withdraw** to view the one-line message and WhatsApp button).
- **`apps/main/src/features/funds/components/withdrawal-modal.tsx`**:
  - Accept `isWithdrawalEnabled`, `hasDeposited`, `hasPlayedBet`, `withdrawalEnabled` (via `settings.withdrawalEnabled`), and `whatsappHref`.
  - Render states inside `WithdrawalModalBody` in priority order:
    1. **Account deactivated / wallet frozen / maintenance** (existing lock banners, or if withdrawal blocked globally/for user):
       - **Blocked state (`!settings.withdrawalEnabled` or `!isWithdrawalEnabled`)**:
         - Single-line alert message:
           - If `!settings.withdrawalEnabled`: `"Withdrawals are currently disabled across the website."`
           - Else (`!isWithdrawalEnabled`): `"Withdrawals are currently disabled for your account."`
         - Direct **WhatsApp Support** button (`<a href={whatsappHref} target="_blank" rel="noopener noreferrer">` opening WhatsApp chat directly; disabled/fallback if no WhatsApp link/number is configured).
    2. **Eligibility check (`walletBalance < minWithdrawalRupees || !hasDeposited || !hasPlayedBet`)**:
       - Show all 3 conditions in a clear checklist inside the dialog with pass/fail indicators:
         1. Minimum balance `>= ₹{minWithdrawalRupees}` (showing current balance)
         2. At least 1 successful deposit
         3. At least 1 bet played (win or loss)
       - Show a **Contact Support on WhatsApp** button (`<a href={whatsappHref} target="_blank" rel="noopener noreferrer">`) + `Close` button.
    3. **Eligible**: show the existing withdrawal amount input, quick chips, payout method selector, and submit button.
- **`apps/main/src/features/funds/components/funds-view.tsx`**:
  - Track `isWithdrawalEnabled`, `hasDeposited`, `hasPlayedBet` in state initialized from `initialData` and updated in `refreshAll()` (also syncing `isWithdrawalEnabled` to `useAuthStore`).

## Left to the Builder

- Exact Drizzle migration filename generated by `drizzle-kit generate`.
- Exact icon/styling polish inside `WithdrawalModal` eligibility checklist and `UserProfileTab` badge/button using `@repo/ui` and `@tabler/icons-react`.
- Unit tests for server withdrawal checks / helper functions and full type/lint/build verification.

