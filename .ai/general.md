# General Rules & Standards

Read when: starting work in the monorepo, reviewing PRs/diffs, writing UI copy, or running checks.

## Commands (pnpm + Turborepo)

- `pnpm dev` — run workspace dev servers via `turbo run dev`
- `pnpm build` — build all workspaces via `turbo run build`
- `pnpm lint` — ESLint across all workspaces (`--max-warnings 0`, zero warnings allowed)
- `pnpm check-types` — TypeScript check across all workspaces (`turbo run check-types`)
- `pnpm format` — Prettier across `**/*.{ts,tsx,md}` (and SQL via `prettier-plugin-sql`)
- Workspace-scoped run: `pnpm --filter <name> <script>` (e.g. `pnpm --filter @repo/database db:generate`, `pnpm --filter main check-types`)

## Code Quality & Formatting

- Always format with `pnpm format` (`.prettierrc` + `prettier-plugin-sql`); never hand-format against Prettier.
- TypeScript `strict: true` and `noUncheckedIndexedAccess: true` are active across all toolings configs — handle `undefined` from indexed access explicitly.
- Zero ESLint warnings (`--max-warnings 0`). Do not suppress lint rules unless strictly justified with a comment explaining why.
- Declare any new environment variable in `turbo.json` (`globalEnv` or task `env`) and validate it in `@repo/config` so `turbo/no-undeclared-env-vars` stays clean.
- Comment **why**, never **what**. Preserve existing unrelated comments and docstrings.

## Minimalist UI & Form Copy Rules

- **No placeholders** on standard form inputs (avoid repeating the label as placeholder text).
- **No helper paragraphs below inputs** unless explaining an actual constraint not obvious from the label.
- **1–2 word field labels** (e.g. `Full Name`, `Phone Number`, `Amount`).
- **Verb-only submit labels** (e.g. `Create`, `Save`, `Verify`, `Submit` — avoid `Submit Form` or `Click Here to Save`).
- **Consistent semantic tokens**: never hardcode colors, fonts, or inline styles; always use `@repo/ui` tokens and components.

## Next.js 16 & React 19 Conventions

- `apps/main` uses Next.js 16 (`next/dist/docs/` inside `apps/main/node_modules/next/dist/docs/` is the authoritative reference for breaking changes) and `reactCompiler: true`.
- Keep `"use client"` boundaries as small and leaf-level as possible. Fetch data in Server Components via `@repo/<service>/server` and pass serializable DTOs down.
- Always check `apps/main/AGENTS.md` and root `AGENTS.md` before modifying `next.config.ts`, `turbo.json`, or Next.js conventions; preserve the managed `BEGIN/END` agent blocks.

## Definition of Done (Any Change)

- [ ] Correct package/app placement per `.ai/structure.md` (no server logic exposed to client, no `"use server"` inside `packages/*`).
- [ ] `pnpm format` run cleanly.
- [ ] `pnpm check-types` passes across the monorepo.
- [ ] `pnpm lint` passes with 0 warnings.
- [ ] `pnpm build` (or relevant filtered build/tests) passes when app/package exports or routes change.

