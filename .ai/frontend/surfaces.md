# Surface Model

Read when: deciding layout/navigation structure, adding a surface inside an app, editing surface tokens, or wiring role-to-surface mapping.
Skip when: feature business logic, auth internals, DB schemas.

## Opt-In Policy (`settings.multi_surface` in `@repo/config`)

Check `settings.multi_surface` in `@repo/config` (and the app's scope) before scaffolding surfaces:

- **`false` (Default — Simple Apps, Standard SaaS, or Dedicated Apps per Role)**:
  - Use the **single default/global surface**: CSS variables in `packages/ui/src/styles/globals.css` (`:root` / `.dark`) + standard Next.js route groups in `apps/<app>/src/app/` (`(marketing)/`, `(app)/`, `(auth)/`) and optional layout shells from `@repo/ui/components/layout/*` (or app `src/components/layout/`).
  - Do NOT create `apps/<app>/src/app/(surfaces)/[surface]/`, `SurfaceProvider`, or `surface.store.ts` prematurely.
  - Keep navigation in `apps/<app>/src/config/navigation.ts` (if needed) so you can promote to multi-surface later without refactoring features.
  - _(Monorepo note: if separate roles live in separate apps such as `apps/main` and `apps/admin`, each app typically uses `multi_surface: false`.)_
- **`true` (Multi-Dashboard / Isolated Contexts Inside One App)**:
  - Use the full Surface Model below when a single Next.js app has 2+ visually or navigationally distinct areas (e.g., `admin`, `employee`, `partner`, `user`; or `land`, `air`, `water`).

---

## Core Concept (When `settings.multi_surface === true`)

A surface is a **named UI configuration object** defined in code — not a DB record, not a feature. It defines the complete visual and navigation context for one section of an app.

**Auth, roles, and business data are handled by domain packages (`@repo/<service>`). The surface only owns appearance and navigation.**

Navigating between surfaces = full page reload. Within a surface = client-side navigation.

## Token Contract

Every `SurfaceConfig` MUST include:

```ts
{
  id: string;                            // unique slug — matches URL segment exactly
  name: string;                          // display name
  colorTokens: Record<string, string>;   // CSS var name -> OKLCH value (e.g. "oklch(0.21 0.006 285.885)")
  radius: "none" | "sm" | "md" | "lg" | "full";
  density: "compact" | "default" | "comfortable";
  shell: "sidebar" | "topbar" | "minimal" | "none";
  chartPalette: string[];                // min 6 OKLCH values for --chart-1 .. --chart-6
  navigation: NavItem[];                 // scoped to this surface
  typography: Record<string, string>;    // CSS var name -> value (font sizes, weights, line-heights)
}
```

- `colorTokens` and `typography` map directly to CSS vars in `packages/ui/src/styles/globals.css`. `SurfaceProvider` applies them to `:root`.
- `chartPalette` MUST have >= 6 entries (`--chart-1` through `--chart-6`). Used by `useChartConfig()` for Recharts series colors.
- `radius` and `density` translate to CSS vars `--radius` / `--radius-*` and `--density-*`.

## File Structure

Shared types/provider/store live in `packages/ui` (`@repo/ui`), while app-specific surface instances and navigation live in `apps/<app>/src/config/surfaces/`:

```
packages/ui/src/
  stores/surface.store.ts        # Shared SurfaceConfig store (when multi_surface === true)
  providers/surface-provider.tsx # Shared SurfaceProvider (when multi_surface === true)
  components/layout/             # Shared shells (sidebar-shell, topbar-shell, minimal-shell, shell-switcher)

apps/<app>/src/config/surfaces/
  _shared.ts                     # SurfaceConfig type, NavItem type, DENSITY_VARS, RADIUS_VARS maps (or re-exported from @repo/ui)
  default.ts                     # Default/global fallback surface (matches globals.css defaults)
  index.ts                       # Registry: Record<slug, SurfaceConfig> + resolveSurface(slug)
  [name].ts                      # One flat file per surface, named by slug (e.g. admin.ts, portal.ts)
```

- NEVER create subdirectories inside `apps/<app>/src/config/surfaces/`. Each surface is one flat file.
- NEVER exceed ~80 lines per surface config. Extract nav items to `[name]-nav.ts` sibling if large.
- `index.ts` exports `resolveSurface(slug: string): SurfaceConfig | null` — pure sync function, no async, no DB. Always provide `defaultSurface` as fallback when migrating from `multi_surface=false`.

## Provider (`settings.multi_surface === true`)

`SurfaceProvider` — Server Component outer, `'use client'` inner `SurfaceStoreInit` (`@repo/ui/providers/surface-provider` + `@repo/ui/stores/surface.store`):

1. Receives resolved `SurfaceConfig` as prop from the app's route layout.
2. Inner component calls `surface.store.setSurface(config)` once on mount.
3. Applies `colorTokens`, `typography`, `RADIUS_VARS[config.radius]`, and `DENSITY_VARS[config.density]` to `document.documentElement.style.setProperty`.
4. NEVER make network calls inside `SurfaceProvider`.
5. NEVER manually call `style.setProperty` anywhere except `SurfaceProvider` and admin token editors.

## Route Setup (`settings.multi_surface === true`)

```
apps/<app>/src/app/(surfaces)/
  [surface]/
    layout.tsx     — resolves surface, optional auth gate via @repo/auth/server, renders SurfaceProvider + shell
    loading.tsx    — within-surface route loading UI
    page.tsx       — surface root redirect
    dashboard/page.tsx
    [feature]/page.tsx
```

`layout.tsx` MUST:

1. Call `resolveSurface(params.surface)` — if null -> `notFound()`.
2. If auth is enabled and surface is protected -> validate session via `@repo/auth/server`, check `ROLE_SURFACE_MAP`.
3. Pass config to `<SurfaceProvider>`.
4. Render the correct shell component based on `config.shell`.

_(Keep public root routes like `/`, `/login`, `/pricing` outside `(surfaces)/[surface]/` so `[surface]` never behaves like a catch-all for marketing pages.)_

## Role Mapping (When Auth + Multi-Surface Are Both Enabled)

`apps/<app>/src/config/roles.ts`:

```ts
ROLE_SURFACE_MAP: Record<UserRole, SurfaceSlug[]>;
PRIMARY_SURFACE: Record<UserRole, SurfaceSlug>;
```

- Single-role user -> redirect to `PRIMARY_SURFACE[role]` on login.
- Multi-role user -> redirect to highest-privilege surface; shell shows surface switcher.
- Surface configs know nothing about roles.

## Shell Architecture (`packages/ui/src/components/layout/` or app `src/components/layout/`)

| File                 | Shell type | Layout                                      |
| -------------------- | ---------- | ------------------------------------------- |
| `sidebar-shell.tsx`  | `sidebar`  | Flex: persistent left nav + content area    |
| `topbar-shell.tsx`   | `topbar`   | Flex-col: horizontal top nav + content      |
| `minimal-shell.tsx`  | `minimal`  | No persistent nav — wizards, auth flows     |
| `shell-switcher.tsx` | —          | Reads `config.shell`, renders correct shell |

- Shells are **Server Components** receiving `SurfaceConfig` (or nav items) as props.
- NEVER use `useStore` in shell files.

## Pitfalls

- Scaffolding `[surface]` dynamic routing for a simple 2–3 page site when `multi_surface=false` -> use default global surface (`packages/ui/src/styles/globals.css` + route groups).
- Creating a DB table for surfaces -> NEVER. Config files only.
- Putting auth checks inside a surface config -> auth belongs in `@repo/auth/server` and route layouts.
- Setting `chartPalette` with <6 entries -> charts fall back to undefined colors.
- Two surface files with the same `id` slug -> slugs must be unique.
- Forgetting to register in `index.ts` -> `resolveSurface` returns null -> 404.
