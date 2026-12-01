# Format Layer (`packages/ui`)

Read when: creating/editing `packages/ui/src/lib/format/` files, or calling any format function in package or app code.
Skip when: backend-only code, DB schema, animation.

## Architecture

Format functions are **locale-aware** but **name-stable**. Callers always write `fmt.formatCurrency(value)` — which locale runs is invisible to them. A single `Formatters` interface enforces the contract.

- **Server (`getFormat(locale)`)**: `const fmt = getFormat(locale)` — pure server-safe function (`@repo/ui/lib/format`), receives locale string from user session, `@repo/config`, or request.
- **Client (`useFormat()`)**: `const fmt = useFormat()` — `"use client"` hook (`@repo/ui/hooks/use-format`) reads locale from `ui.store`, memoized until locale changes. _(Keep `useFormat()` in a `"use client"` file separate from `getFormat()` so Server Components importing `getFormat()` never pull client hooks.)_

Locale is **global** across the app. Not per-surface.

## Locale Priority (highest -> lowest)

1. User preference — stored in DB, hydrated into session on login.
2. Zustand `ui.store.locale` — runtime override (user changes in settings).
3. `settings.locale` (or `siteConfig.locale`) in `@repo/config` — project default.

## Files

```
packages/ui/src/
  lib/format/
    types.ts      — Formatters interface, all option types
    IN.ts         — en-IN locale implementation
    index.ts      — getFormat(locale) factory + Formatters/option types (server-safe, NO "use client")
  hooks/
    use-format.ts — "use client" useFormat() hook reading ui.store.locale + calling getFormat()
```

- MUST import `getFormat` and types from `@repo/ui/lib/format` and `useFormat` from `@repo/ui/hooks/use-format`. NEVER import from `@repo/ui/lib/format/IN` or any locale file directly.
- `lib/format/index.ts` exports only: `getFormat`, `Formatters` type, option types.

## `Formatters` Interface

Every locale file MUST export an object satisfying this contract (identical signatures):

```
formatNumber(value: number, options?: NumberFormatOptions): string
formatCurrency(minorUnits: number, options?: CurrencyFormatOptions): string
formatDate(value: Date | string, options?: DateFormatOptions): string
formatDateTime(value: Date | string, options?: DateTimeFormatOptions): string
formatRelativeTime(value: Date | string): string
formatPercent(value: number, decimals?: number): string
formatFileSize(bytes: number): string
formatPhone(value: string): string
formatCompact(value: number): string
```

## Rules

- `formatCurrency` takes **integer minor units** (paise/cents). NEVER floats. `150000` = ₹1,500.00 in INR.
- MUST use `Intl` API only (`Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`). NEVER use moment.js, date-fns, or numeral.js for formatting.
- `formatCompact` uses Indian notation by default: `1.5L` (lakh), `10Cr` (crore), fallback `1.5K`. A US locale would use `1.5M`.
- Dates default to `timeZone: "Asia/Kolkata"` in `IN.ts`. Each locale sets its own default timezone.
- NEVER add locale-specific logic to `index.ts` — it is a factory only.
- NEVER export raw locale functions from `index.ts` — only the factory and types.

## Adding a Locale

1. Create `packages/ui/src/lib/format/[XX].ts` implementing the `Formatters` interface.
2. Add a `case "[XX]":` branch in `getFormat()` in `packages/ui/src/lib/format/index.ts`.
3. NEVER import the new file unconditionally — only inside the `case` branch (tree-shaking).
4. Test all 9 functions against expected output for that locale.

## Best Practices

- Column cell formatters: call `fmt.formatCurrency(row.original.amount)` — where `fmt` comes from `useFormat()` at the top of the column factory.
- Chart tooltips: use `fmt.formatNumber(value)` or `fmt.formatCurrency(value)` inside custom tooltip components.
- Relative dates: pass the ISO string from the DB directly to `formatRelativeTime`. NEVER construct a `Date` manually for relative time.
- Money display: always `formatCurrency(minorUnits)`. NEVER `(amount / 100).toFixed(2)`.

## Pitfalls

- Calling `formatCurrency(15.00)` with a float -> pass `1500` (minor units).
- Importing from `@repo/ui/lib/format/IN` in a component -> import from `@repo/ui/lib/format`.
- Exporting `useFormat()` from the same module as `getFormat()` -> breaks Server Component imports; keep `useFormat` in `packages/ui/src/hooks/use-format.ts`.
- Creating a second `useFormat` hook in a package or app -> use `@repo/ui/hooks/use-format`.
- Using `new Date().toLocaleDateString()` instead of `formatDate` -> use the format layer.
