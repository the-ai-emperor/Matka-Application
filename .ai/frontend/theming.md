# Theming & CSS Variables (Tailwind CSS v4)

Read when: editing `packages/ui/src/styles/globals.css`, adding/modifying CSS vars, or wiring Tailwind v4 `@theme` tokens across packages and apps.
Skip when: dark mode specifics (use `.ai/frontend/dark-mode.md`), surface config editing (use `.ai/frontend/surfaces.md`).

## Architecture

Single global stylesheet at `packages/ui/src/styles/globals.css` (imported in apps via `import "@repo/ui/globals.css"`) using **Tailwind CSS v4** CSS-first configuration (`@import "tailwindcss"`, `@theme inline`, `@custom-variant dark`, `@source`). There is **no `tailwind.config.ts`**.

- Default mode (`settings.multi_surface === false`): root `:root` and `.dark` blocks in `packages/ui/src/styles/globals.css` serve as the single global default surface.
- Multi-surface mode (`settings.multi_surface === true`): `SurfaceProvider` overrides active CSS variables on `:root` at runtime.
- Monorepo class scanning: `packages/ui/src/styles/globals.css` includes `@source "..";` for `packages/ui`. When an app (`apps/<app>`) or service package (`packages/<service>`) uses Tailwind utility classes, ensure Tailwind scans those source directories (via `@source` in the app's CSS entry importing `@repo/ui/globals.css` or in `globals.css`, plus `@tailwindcss/turbopack` configured in `apps/<app>/next.config.ts`).
- NEVER hardcode hex, rgb, hsl, or oklch literals in components. MUST use Tailwind classes backed by semantic tokens.
- NEVER use `style={{ color: "#..." }}` in component code.

## CSS Variable & `@theme inline` Naming

MUST follow the shadcn + Tailwind v4 token contract in `packages/ui/src/styles/globals.css`. NEVER invent unmapped prefixes without updating `@theme inline`:

| CSS Variable                                     | `@theme inline` Mapping         | Tailwind Usage                               |
| ------------------------------------------------ | ------------------------------- | -------------------------------------------- |
| `--background` / `--foreground`                  | `--color-background`            | `bg-background`, `text-foreground`           |
| `--primary` / `--primary-foreground`             | `--color-primary`               | `bg-primary`, `text-primary-foreground`      |
| `--secondary` / `--secondary-foreground`         | `--color-secondary`             | `bg-secondary`, `text-secondary-foreground`  |
| `--muted` / `--muted-foreground`                 | `--color-muted`                 | `bg-muted`, `text-muted-foreground`          |
| `--accent` / `--accent-foreground`               | `--color-accent`                | `bg-accent`, `text-accent-foreground`        |
| `--destructive`                                  | `--color-destructive`           | `bg-destructive`, `text-destructive`         |
| `--card` / `--card-foreground`                   | `--color-card`                  | `bg-card`, `text-card-foreground`            |
| `--popover` / `--popover-foreground`             | `--color-popover`               | `bg-popover`, `text-popover-foreground`      |
| `--border` / `--input` / `--ring`                | `--color-border`                | `border-border`, `border-input`, `ring-ring` |
| `--sidebar-*`                                    | `--color-sidebar-*`             | Sidebar shell tokens                         |
| `--radius`                                       | `--radius-sm` .. `--radius-4xl` | `rounded-sm`, `rounded-md`, `rounded-lg`     |
| `--chart-1` .. `--chart-6`                       | `--color-chart-1` .. `6`        | Chart components only                        |
| `--font-sans` / `--font-mono` / `--font-heading` | `--font-*`                      | `font-sans`, `font-mono`, `font-heading`     |

_(Note: project-specific semantic extensions like `--border-gold` -> `--color-border-gold` follow the same `:root` + `@theme inline` pattern.)_
Optional surface-controlled density/typography vars (added on demand when `settings.multi_surface === true`): `--density-gap`, `--density-padding`, `--font-size-*`, `--font-weight-*`, `--line-height-*`.

## Color Values

MUST define color token values in **OKLCH** (`oklch(0.21 0.006 285.885)`) inside `:root` and `.dark` in `packages/ui/src/styles/globals.css` (and in `SurfaceConfig.colorTokens` when overriding). Tailwind v4 `@theme inline` maps `--color-<name>: var(--<name>)` directly, supporting native opacity modifiers like `bg-primary/80` or `outline-ring/50`.

## `packages/ui/src/styles/globals.css` Structure

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@source "..";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-geist-mono);
  --font-heading: var(--font-sans);
  /* ...mapped shadcn, sidebar, chart-1..6, and radius tokens */
}

:root {
  --background: oklch(0.14 0.05 255);
  --foreground: oklch(0.99 0 0);
  /* ...default palette, --radius, --chart-1..5/6, --sidebar-* */
}

.dark {
  /* ...global dark overrides */
}
```

- `packages/ui/src/styles/globals.css` holds the global fallback/default surface tokens. NEVER add per-surface CSS class blocks (`[data-surface="admin"]`) to `globals.css`. When `settings.multi_surface === true`, `SurfaceProvider` injects overrides at runtime.

## Surface Token Injection (`settings.multi_surface === true`)

When enabled, `SurfaceProvider` calls `document.documentElement.style.setProperty(varName, value)` for `SurfaceConfig.colorTokens`, `typography`, `radius`, and `density`. NEVER call `style.setProperty` manually in feature or package components — only `SurfaceProvider` (and admin token editors) write to `:root`.

## Best Practices

- Always use semantic token names (`text-primary`, `bg-muted`, `text-muted-foreground`) over raw Tailwind palette colors (`text-blue-500`, `bg-red-300`).
- Always add a `:root` fallback in `packages/ui/src/styles/globals.css` for any new CSS var before referencing it in `@theme inline`.
- Never create `tailwind.config.js` or `tailwind.config.ts`; extend theme tokens inside `@theme inline` in `packages/ui/src/styles/globals.css`.

## Pitfalls

- Creating `tailwind.config.ts` -> obsolete in Tailwind v4; use `@theme inline` in `packages/ui/src/styles/globals.css`.
- Duplicating `globals.css` inside `apps/*` -> import `@repo/ui/globals.css` (or import it from a thin app CSS file that only adds `@source` directives).
- Using `style={{ color: "#3b82f6" }}` or `bg-red-300` -> use semantic token classes (`text-primary`, `bg-destructive/10`).
- New CSS var referenced in `@theme inline` without a `:root` fallback -> add default in `packages/ui/src/styles/globals.css`.
- Circular font var (`--font-sans: var(--font-sans)`) -> bind `next/font` to a distinct var when needed and map `--font-sans` cleanly.
