# Dark Mode (Tailwind CSS v4)

Read when: setting up dark mode, toggling theme, or wiring default fallback behavior.
Skip when: surface token editing (use `.ai/frontend/theming.md`), feature logic.

## Architecture

Dark mode is **global** — all pages and surfaces within an app toggle together. NEVER implement per-surface dark/light switching.
Default mode comes from `settings.dark_mode` in `@repo/config` (`"system" | "light" | "dark"`). Client toggles (if added) override temporarily via `localStorage` and fall back to `settings.dark_mode`.

## Behavior by `settings.dark_mode`

| `settings.dark_mode` | Default Behavior                           | Toggle UI      |
| -------------------- | ------------------------------------------ | -------------- |
| `"system"`           | Light + Dark supported; follows OS default | Shown in shell |
| `"light"`            | Light only, single mode                    | None           |
| `"dark"`             | Force dark mode always                     | None           |

## Implementation (Tailwind CSS v4)

- Tailwind v4 variant in `packages/ui/src/styles/globals.css`: `@custom-variant dark (&:is(.dark *));` (class `.dark` on `<html>`).
- State (when `settings.dark_mode === "system"`): `packages/ui/src/stores/ui.store.ts` -> `isDark: boolean`, `setDark(v: boolean)`.
- Persistence: `localStorage` key `theme`. Read before first render (blocking `<script>` in `apps/<app>/src/app/layout.tsx`) with fallback to `settings.dark_mode` to prevent flash of wrong theme.
- `ThemeProvider` (`packages/ui/src/providers/theme-provider.tsx`) reads `ui.store.isDark` (or enforces `settings.dark_mode`) and toggles `.dark` on `<html>`.
- Root `<html>` carries `suppressHydrationWarning` (already configured in `apps/main/src/app/layout.tsx`).

## Surface Dark Variants (`settings.multi_surface === true`)

A surface MAY define dark palette overrides in `colorTokens` using the `dark:` prefix:

```ts
colorTokens: {
  "--primary": "oklch(0.488 0.243 264.376)",       // light
  "dark:--primary": "oklch(0.707 0.165 254.624)",  // dark override (optional)
}
```

`SurfaceProvider` applies `dark:`-prefixed vars only when `isDark === true` (stripping the `dark:` prefix before `setProperty`). If a surface has no dark overrides, the global `.dark` block in `packages/ui/src/styles/globals.css` applies.

## `packages/ui/src/styles/globals.css` `.dark` Block

The `.dark` block in `packages/ui/src/styles/globals.css` defines all global dark semantic tokens (`--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--border`, `--chart-1`..`--chart-6`, `--sidebar-*`).

## Pitfalls

- Rendering a dark mode toggle when `settings.dark_mode` is `"light"` or `"dark"` -> check `@repo/config` first.
- Flash of wrong theme on load -> read `localStorage` / `prefers-color-scheme` with fallback to `settings.dark_mode` before hydration.
- Using `@media (prefers-color-scheme: dark)` in CSS -> MUST use `@custom-variant dark (&:is(.dark *));` so explicit toggles work.
- Surface dark vars not applying -> ensure `SurfaceProvider` strips `dark:` prefix before `setProperty`.
