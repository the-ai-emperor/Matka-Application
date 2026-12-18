# Withdrawal Controls & Eligibility Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add per-wallet and website-wide withdrawal enablement toggles, admin controls, direct WhatsApp support links when withdrawals are blocked or ineligible, and server + UI enforcement of the three withdrawal eligibility conditions (`walletBalance >= minWithdrawalRupees`, `wallet.deposit > 0`, `wallet.bet > 0`).

**Architecture:** `public.wallet` gains `is_withdrawal_enabled` (`boolean DEFAULT true NOT NULL`) and `@repo/settings` gains global `withdrawal_enabled` (`boolean`, `finance`, `isPublic: true`). `@repo/transactions` computes `hasDeposited` and `hasPlayedBet` directly from `wallet.deposit > 0` and `wallet.bet > 0`, enforces all global, per-user, and eligibility rules inside `requestManualWithdrawal`, and `apps/main`'s `WithdrawalModal` renders single-line block notices or the 3-condition checklist with a direct WhatsApp support button (`buildWhatsAppHref`).

**Tech Stack:** TypeScript, Drizzle ORM/Kit, PostgreSQL, Zod, Next.js 16, React 19, Base UI / `@repo/ui`, Tabler icons, `next-safe-action`, `tsx --test`.

**Spec:** [docs/superpowers/specs/2026-12-18-withdrawal-controls-and-eligibility-design.md](../specs/2026-12-18-withdrawal-controls-and-eligibility-design.md)

## Global Constraints

- Exact eligibility conditions:
  1. `walletBalance >= minWithdrawalRupees`
  2. `wallet.deposit > 0`
  3. `wallet.bet > 0` (regardless of win/loss or result declaration)
- Keep **Withdraw** button clickable in `FundsActionButtons` when `withdrawalEnabled === false` or `isWithdrawalEnabled === false` so clicking it opens the modal with the one-line block message + WhatsApp button.
- Every server-side check (`!settings.withdrawalEnabled`, `!wallet.is_withdrawal_enabled`, and all 3 conditions) must be enforced inside `requestManualWithdrawal` in `@repo/transactions`.
- Reuse `@repo/ui` components (`Dialog`, `Button`, `Badge`) and existing WhatsApp URL builder (`buildWhatsAppHref`).
- Agents NEVER run `db:migrate` against a shared DB; generate the Drizzle migration and verify with `db:check`.

## Review Focus

- **Block message priority & single-line clarity:** If `!settings.withdrawalEnabled`, show the website-wide block message; else if `!isWithdrawalEnabled`, show the user-specific block message; both in a single concise line with a direct WhatsApp chat button.
- **Eligibility dialog vs locked account/frozen wallet:** Account deactivation (`!isAccountActive`) and frozen wallet (`walletStatus !== "active"`) remain enforced; when withdrawal toggles are active and any of the 3 conditions fails, all 3 conditions render with pass/fail status and a WhatsApp contact support button.
- **WhatsApp href fallback when unconfigured:** `buildWhatsAppHref` returns `""` if neither `whatsapp_link` nor `whatsapp_number` is set; UI disables/omits or gracefully handles an empty href rather than linking to `#` or broken URLs.
- **Server-side enforcement bypass protection:** Direct calls to `requestManualWithdrawalAction` cannot bypass global `withdrawal_enabled`, `wallet.is_withdrawal_enabled`, `deposit > 0`, `bet > 0`, or `currentBalance >= minWithdrawalRupees`.
- **Admin toggle persistence:** Toggling `is_withdrawal_enabled` in `apps/admin` creates the `wallet` row if missing (`onConflictDoUpdate`) and updates `UserDetailsView` state immediately.

---

### Task 1: Add `wallet.is_withdrawal_enabled` & Drizzle Migration (`@repo/database`)

**Files:**

- Modify: `packages/database/src/schema/auth/wallet/wallet.table.ts:17-20`
- Create: `packages/database/drizzle/<timestamp>_add_wallet_is_withdrawal_enabled/migration.sql` (via `db:generate`)

**Interfaces:**

- Produces: `walletTable.is_withdrawal_enabled` (`boolean`, `default(true)`, `notNull`)

- [ ] **Step 1: Add `is_withdrawal_enabled` to `packages/database/src/schema/auth/wallet/wallet.table.ts`**

Add `is_withdrawal_enabled: t.boolean().default(true).notNull(),` directly after `status` (before `deposit`).

- [ ] **Step 2: Generate migration**

Run: `pnpm --filter @repo/database db:generate --name add_wallet_is_withdrawal_enabled`
Expected: Migration created adding `"is_withdrawal_enabled" boolean DEFAULT true NOT NULL`.

- [ ] **Step 3: Format and verify `@repo/database`**

Run: `pnpm exec prettier --write packages/database/src/schema/auth/wallet/wallet.table.ts && pnpm --filter @repo/database db:check && pnpm --filter @repo/database check-types && pnpm --filter @repo/database lint`
Expected: `Database check passed (...)`, 0 type errors, 0 lint warnings.

---

### Task 2: Global `withdrawal_enabled` Setting (`@repo/settings`) & Shared `buildWhatsAppHref` (`@repo/transactions`, `@repo/common`)

**Files:**

- Modify: `packages/settings/src/registry.ts:45-67`
- Modify: `packages/transactions/src/utils/index.ts:1-96`
- Test: `packages/transactions/src/utils/index.test.ts`
- Modify: `packages/common/src/components/support-view.tsx:37-55`

**Interfaces:**

- Produces:
  - Setting slug `"withdrawal_enabled"` (`boolean`, default `true`, category `"finance"`, `isPublic: true`)
  - `buildWhatsAppHref(link?: string, phone?: string): string` in `@repo/transactions/utils`

- [ ] **Step 1: Write failing unit tests for `buildWhatsAppHref` in `packages/transactions/src/utils/index.test.ts`**

Test:

- Full `https://wa.me/...` link passes through.
- Bare domain `wa.me/919876543210` gets `https://` prefixed.
- 10-digit Indian phone number formats to `https://wa.me/91<digits>`.
- International digits with country code format to `https://wa.me/<digits>`.
- Empty/whitespace inputs return `""`.

- [ ] **Step 2: Run test to verify it fails**

Run: `./packages/database/node_modules/.bin/tsx --test packages/transactions/src/utils/index.test.ts`
Expected: FAIL (`buildWhatsAppHref` not exported).

- [ ] **Step 3: Add `withdrawal_enabled` to `registry.ts`, implement `buildWhatsAppHref` in `packages/transactions/src/utils/index.ts`, and reuse it in `support-view.tsx`**

- [ ] **Step 4: Run tests, type-check, and lint**

Run: `./packages/database/node_modules/.bin/tsx --test packages/transactions/src/utils/index.test.ts && pnpm --filter @repo/settings check-types && pnpm --filter @repo/settings lint`
Expected: PASS.

---

### Task 3: Auth Types, Schema, Service, & Admin Per-User Toggle (`@repo/auth`, `apps/admin`)

**Files:**

- Modify: `packages/auth/src/types/index.ts:10-22`
- Modify: `packages/auth/src/server/internal/mapper.ts:10-24`
- Modify: `packages/auth/src/schemas/index.ts:215-225`
- Modify: `packages/auth/src/server/admin-users-service.ts:318-348`
- Modify: `packages/auth/src/server/index.ts:17-28`
- Modify: `apps/admin/src/features/admin/users/actions/admin-users.actions.ts:73-85`
- Modify: `apps/admin/src/features/admin/users/components/user-profile-tab.tsx:63-85, 229-247, 309-330`
- Modify: `apps/admin/src/features/admin/users/components/user-detail-modals.tsx:528-621`
- Modify: `apps/admin/src/features/admin/users/components/user-details-view.tsx:65-75, 261-273, 331-338`

**Interfaces:**

- Consumes: `walletTable.is_withdrawal_enabled` from Task 1
- Produces:
  - `AuthUser.isWithdrawalEnabled: boolean`
  - `adminUpdateWalletWithdrawalSchema` & `AdminUpdateWalletWithdrawalInput`
  - `updateUserWithdrawalByAdmin(caller, input): Promise<AdminAuthUser>`
  - `updateUserWithdrawalAction` & `ChangeUserWithdrawalAccessDialog`

- [ ] **Step 1: Add `isWithdrawalEnabled` to `AuthUser` and `toAuthUser`**
- [ ] **Step 2: Add `adminUpdateWalletWithdrawalSchema` and `updateUserWithdrawalByAdmin` and export from `@repo/auth/server`**
- [ ] **Step 3: Add `updateUserWithdrawalAction`, `ChangeUserWithdrawalAccessDialog`, and wire badge/button in `UserProfileTab` & `UserDetailsView`**
- [ ] **Step 4: Verify `@repo/auth` and `admin`**

Run: `pnpm --filter @repo/auth check-types && pnpm --filter admin check-types && pnpm --filter admin lint`
Expected: PASS (0 type errors, 0 lint warnings).

---

### Task 4: Server Withdrawal Eligibility & Block Enforcement (`@repo/transactions`, `apps/main` actions)

**Files:**

- Modify: `packages/transactions/src/types/index.ts:85-103`
- Modify: `packages/transactions/src/server/funds-service.ts:69-145, 388-531`
- Create: `packages/transactions/src/server/internal/withdrawal-eligibility.ts` (pure validator helper tested via TDD)
- Test: `packages/transactions/src/server/internal/withdrawal-eligibility.test.ts`
- Modify: `apps/main/src/features/funds/actions/funds.actions.ts:13-66`

**Interfaces:**

- Consumes: `walletTable.is_withdrawal_enabled`, `withdrawal_enabled`, `whatsapp_number`, `whatsapp_link`
- Produces:
  - `UserFundsSettings.withdrawalEnabled`, `whatsappNumber`, `whatsappLink`
  - `UserFundsInitialData.isWithdrawalEnabled`, `hasDeposited`, `hasPlayedBet`
  - `assertWithdrawalEligibility(...)` helper in `packages/transactions/src/server/internal/withdrawal-eligibility.ts`

- [ ] **Step 1: Write failing unit tests in `packages/transactions/src/server/internal/withdrawal-eligibility.test.ts`**

Test `assertWithdrawalEligibility` rejects with exact messages when:

- `!withdrawalEnabled` -> website disabled
- `!isWithdrawalEnabled` -> user disabled
- `walletBalance < minWithdrawalRupees` -> balance below min withdrawal
- `!hasDeposited` (`deposit <= 0`) -> deposit required
- `!hasPlayedBet` (`bet <= 0`) -> at least one bet required
- Passes when all conditions hold.

- [ ] **Step 2: Run test to verify it fails**

Run: `./packages/database/node_modules/.bin/tsx --conditions=react-server --test packages/transactions/src/server/internal/withdrawal-eligibility.test.ts`
Expected: FAIL (`withdrawal-eligibility` missing).

- [ ] **Step 3: Implement `withdrawal-eligibility.ts`, update `types/index.ts`, `funds-service.ts`, and `funds.actions.ts`**
- [ ] **Step 4: Run tests and verify `@repo/transactions`**

Run: `./packages/database/node_modules/.bin/tsx --conditions=react-server --test packages/transactions/src/server/internal/withdrawal-eligibility.test.ts packages/transactions/src/utils/index.test.ts && pnpm --filter @repo/transactions check-types && pnpm --filter @repo/transactions lint`
Expected: PASS.

---

### Task 5: User `/funds` Withdrawal Modal, Action Buttons & WhatsApp Support (`apps/main`)

**Files:**

- Modify: `apps/main/src/features/funds/components/funds-action-buttons.tsx:1-58`
- Modify: `apps/main/src/features/funds/components/withdrawal-modal.tsx:1-454`
- Modify: `apps/main/src/features/funds/components/funds-view.tsx:1-118`

**Interfaces:**

- Consumes: `UserFundsInitialData` (`isWithdrawalEnabled`, `hasDeposited`, `hasPlayedBet`), `UserFundsSettings` (`withdrawalEnabled`, `whatsappLink`, `whatsappNumber`), `buildWhatsAppHref` from `@repo/transactions/utils`

- [ ] **Step 1: Update `FundsActionButtons` so `Withdraw` stays clickable when withdrawals are disabled globally or per-user (keeping deposit/frozen/maintenance disabling intact)**
- [ ] **Step 2: Update `WithdrawalModal` to render:**
  - Single-line block state when `!settings.withdrawalEnabled` or `!isWithdrawalEnabled`, with a direct WhatsApp support link button (`buildWhatsAppHref`).
  - 3-condition checklist dialog (`walletBalance >= minWithdrawalRupees`, `hasDeposited`, `hasPlayedBet`) with pass/fail icons + WhatsApp contact support button when any condition is unmet.
  - Existing withdrawal form when enabled and all 3 conditions pass.
- [ ] **Step 3: Wire `isWithdrawalEnabled`, `hasDeposited`, `hasPlayedBet` in `FundsView` (state + `refreshAll` + `useAuthStore` sync)**
- [ ] **Step 4: Verify `apps/main` funds files**

Run: `pnpm --filter main exec eslint src/features/funds/components/funds-action-buttons.tsx src/features/funds/components/withdrawal-modal.tsx src/features/funds/components/funds-view.tsx src/features/funds/actions/funds.actions.ts --max-warnings 0`
Expected: PASS (0 warnings).

---

### Task 6: Final Verification

- [ ] **Step 1: Format all modified files**
- [ ] **Step 2: Run all unit tests, `db:check`, `check-types`, `lint` across affected packages, and `admin` build**
