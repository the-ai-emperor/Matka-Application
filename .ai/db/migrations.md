# Database Migrations and Apply (`packages/database`)

Read when: changing the schema or SQL objects, creating or applying migrations, removing a database object, or deciding who runs which db command.
Skip when: locating or placing db files (use `.ai/db/structure.md`).

## Note

Covers ONLY the lifecycle of database changes inside `packages/database` (`@repo/database`). File placement lives in `.ai/db/structure.md`.

## Model

- `packages/database/drizzle/` = Drizzle Kit migration history for Drizzle-managed objects. NEVER edit an applied migration. Config: `packages/database/drizzle.config.ts`.
- Drizzle-managed (Kit generates migrations): tables, enums, TS views.
- Repeatable raw SQL (`.sql` files in `packages/database/src/`): functions, triggers, grants, extras, global files. `packages/database/scripts/apply-sql.ts` applies them AFTER `drizzle-kit migrate`, only when the file hash changed. Every `.sql` file MUST be idempotent.
- Fresh database and upgrade use the same path: migrate, then apply-sql, then seed reference data.
- Dynamic state (applied migrations, applied-file hashes) lives only in the database and in `packages/database/drizzle/`; NEVER in `packages/database/src/`.

## Commands and Who Runs Them

Run from `packages/database` or via `pnpm --filter @repo/database <script>`:

| Step               | Command                                                         | Who                             |
| ------------------ | --------------------------------------------------------------- | ------------------------------- |
| Generate migration | `pnpm --filter @repo/database db:generate` (`--custom` for SQL) | Agent writes the migration file |
| Migrate            | `pnpm --filter @repo/database db:migrate`                       | Human or CI                     |
| Apply SQL files    | `pnpm --filter @repo/database db:apply-sql`                     | Human or CI                     |
| Seed               | `pnpm --filter @repo/database db:seed`                          | Human or CI                     |
| Check composition  | `pnpm --filter @repo/database db:check` (files only, no DB)     | Agent or CI                     |

Agents NEVER run migrate, apply-sql, or seed against a shared database.

## Apply Order (`packages/database/scripts/apply-sql.ts`)

1. `src/global/global.pre.sql`
2. `drizzle-kit migrate` (enums, tables, TS views)
3. Functions: `src/global/fn/*`, then each group's `_fn/*` (session `check_function_bodies = off`, so order is irrelevant)
4. All `<table>.triggers.sql`
5. `<table>.sql`, `<table>.grants.sql`, then `<group>.sql`
6. `src/global/global.sql`

Each file runs in a transaction and is skipped when its hash is unchanged. Stop at the first failure. A recorded file that no longer exists is reported as an orphan: add a DROP migration.

## Change Recipes

- Table, enum, or TS view: edit its file under `packages/database/src/`, run `db:generate`, commit the migration in `packages/database/drizzle/`.
- Function, trigger, grant, or extras: edit the `.sql` file only (idempotent). No migration; `apply-sql` applies it.
- Removing any object: delete its definition and generate a custom migration containing the `DROP`.
- Triggers: `CREATE OR REPLACE TRIGGER` on PostgreSQL 14+, otherwise `DROP TRIGGER IF EXISTS` then `CREATE`.

## Rules

- Drizzle-managed objects MUST NOT depend on repeatable SQL (it exists only after migrate): no default, check, or TS view may call a project function.
- Kit schema globs (relative to `packages/database/`): `src/enums/*.ts`, `src/schema/**/*.table.ts`, `src/schema/**/*.generated.ts`, `src/schema/**/views/*.view.ts`, `src/views/*.view.ts`. Never relation, zod, errors, server, or SQL files.
- Kit does not diff `.sql` files; raw SQL changes never appear in generated migrations.
- `packages/database/scripts/connection.ts` is the ONLY connection helper for db scripts: reads `DB_URL` once (loaded from root `.env*` / Turborepo env), opens one client, sets session options, always closes. It never imports from `apps/*`, `packages/ui`, or `packages/database/src/server/`.
- Declare `DB_URL` in `turbo.json` `globalEnv` (already configured) and pass through package task env if Drizzle commands run via `turbo`.

## Verified Runtime Behavior

- `drizzle-kit` `1.0.0-rc.6` and `pg` `8.x` are the pinned baseline for `packages/database`.
- `packages/database/scripts/apply-sql.ts` runs each `.sql` file in a transaction with `SET LOCAL check_function_bodies = off` for functions and tracks file hashes in `drizzle._applied_sql`.
- `packages/database/src/` files use relative imports only, so Drizzle Kit executes schema globs without alias resolution issues.
