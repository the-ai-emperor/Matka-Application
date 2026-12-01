# Frontend Instructions

Read when: any frontend UI task — global UI primitives, domain/service components, app pages, styling, state, forms, tables, charts, animation, icons, formatting.
Skip when: backend-only work (package `server/`, DB, migrations) that has zero UI involvement.

## Monorepo UI Architecture (3 Tiers)

1. **Global UI (`packages/ui` -> `@repo/ui`)**:
   - All reusable primitives (`src/components/ui/`), domain-free composed components (`composed/`, `data-table/`, `form/`, `feedback/`, `layout/`), Tailwind v4 CSS (`src/styles/globals.css`), shared hooks (`src/hooks/`), formatters (`src/lib/format/`), shared providers (`src/providers/`), and shared UI stores (`src/stores/`).
2. **Domain / Service UI (`packages/<service>/src/components/` -> `@repo/<service>/components/*`)**:
   - Local or modified domain components (e.g. `<LoginForm>`, `<OtpVerifyCard>`, `<UserProfileCard>`) built on `@repo/ui` primitives and `@repo/<service>/schemas`.
   - MUST stay server-unaware: NEVER import `@repo/<service>/server` or app Server Actions directly. Accept callbacks/actions and data via props.
3. **App UI (`apps/<app>/src/`)**:
   - App Router pages/layouts (`src/app/`), app-level providers (`src/providers/`), and app feature wrappers (`src/features/<name>/`) that fetch server data via `@repo/<service>/server` in Server Components and wire app Server Actions (`"use server"`) into package or `@repo/ui` components.

## UI Primitives Rule (shadcn + Base UI — Strict)

- **Install Before Building**: Always check `packages/ui/src/components/ui/` first. If a UI component exists in shadcn, install it into `packages/ui` via `pnpm dlx shadcn@latest add <component> -c packages/ui` rather than building it from scratch (or creating duplicate primitives inside `apps/*`).
- **No Native HTML Controls**: NEVER use raw native HTML interactive elements (`<select>`, `<input>`, `<textarea>`, `<button>`, `<dialog>`, native checkboxes/radios) in app, package, or feature UI — even inside third-party libraries (e.g. `react-hook-form`, `@tanstack/react-table`, chart filters). ALWAYS use `@repo/ui/components/ui/*` (`<Select>`, `<Input>`, `<Textarea>`, `<Button>`, `<Dialog>`, `<Checkbox>`).
- **Skill & Base UI Rules**: Use the installed `shadcn` skill (and `tailwind-design-system` / `frontend-design` when designing layouts). Compose via Base UI's `render` prop (`<Button render={<Link href="/" />} nativeButton={false}>`) — NEVER Radix `asChild`. Preserve `data-slot` attributes on all primitives.

## Reading Strategy

Each file below is **self-contained**. Load only the file(s) matching your task — never load all.

**Quick scan**: `grep -n "^## " .ai/frontend/<file>.md` to see section headers before loading the full file.

## File Routing

| Task                                                                            | File to Load      |
| ------------------------------------------------------------------------------- | ----------------- |
| Number, date, currency, phone formatting                                        | `format.md`       |
| Surface config (colors, radius, density, shell, nav, chart palette, typography) | `surfaces.md`     |
| CSS variables, Tailwind v4 `@theme inline` tokens                               | `theming.md`      |
| Dark mode setup and behavior                                                    | `dark-mode.md`    |
| Zustand stores, TanStack Query, providers                                       | `state.md`        |
| Data tables, columns, filters, row actions, virtualization                      | `tables.md`       |
| Charts (shadcn/Recharts), chart colors, tooltips                                | `charts.md`       |
| Loading states, skeletons, image blur, lazy loading                             | `loading.md`      |
| Single-step forms (`useActionForm`)                                             | `forms.md`        |
| Multi-step wizard forms (`useWizardForm`)                                       | `wizard-forms.md` |
| Animation (`<Motion>` component), variants, motion rules                        | `animation.md`    |
| Icons (Tabler), dynamic icon resolver                                           | `icons.md`        |

## Cross-File Dependencies

```
format.md   <- used by tables.md, charts.md, forms.md
surfaces.md <- consumed by theming.md, charts.md, state.md
theming.md  <- consumed by all component files
state.md    <- consumed by tables.md, charts.md
dark-mode.md <- depends on theming.md and state.md
```

## Priority

All frontend decisions follow this order: **Consistency -> Performance -> Beautiful/Animation**.
