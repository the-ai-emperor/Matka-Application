# Database Code Style (`packages/database`)

Read when: writing or editing any `*.table.ts`, `*.zod.ts`, `_shared/columns.ts`, or `.sql` file under `packages/database/src/`.
Skip when: placing files or choosing import paths (use `.ai/db/structure.md`), shipping changes (use `.ai/db/migrations.md`), or writing queries in service packages (use `.ai/backend/`).

## Rules

### Formatting

- MUST format only through Prettier (`.prettierrc` + `prettier-plugin-sql` via `pnpm format` at repo root) for TypeScript and SQL. NEVER hand-format against it; accept formatter output, including chain layout.
- NEVER set the Drizzle `casing` option; column keys already equal column names.

### Naming

- MUST name a column identically in SQL and TS, in snake_case. NEVER pass a column-name string to a builder; the key is the name.
- table: plural snake_case (`agents`, `user_sessions`)
- table const: `<camelCaseName>Table` (`userSessionsTable`)
- enum: SQL `order_status`, TS `orderStatusEnum`
- primary key: `id`
- foreign key column: `<singular>_id`
- boolean column: `is_` or `has_` prefix
- timestamp column: `_at` suffix
- constraint: `<table>_<cols>_<kind>`, kind is `idx`, `uq`, `ck`, or `fk`
- types: `<Singular>Row`, `<Singular>Insert`
- zod: `<singular>SelectSchema`, `<singular>InsertSchema`, `<singular>UpdateSchema`
- SQL function: `rpc_`, `trgfn_`, or `fn_` + `<table>_<verb>`
- SQL function params and locals: `p_` and `v_` prefixes

### Table files

- MUST order a file: imports, table, type exports.
- MUST import pg-core as `import * as t from "drizzle-orm/pg-core"` and write `t.pgTable`, `t.uuid()`.
- MUST write one column per block, separated by one blank line.
- MUST chain in this order: type, `primaryKey`, `default*`, `references`, `unique`, `$onUpdate`, `notNull`.
- NEVER add `.notNull()` to a primary key; it is implied.
- MUST leave a column nullable only when null has business meaning; otherwise `.notNull()`.
- MUST set `onDelete` explicitly on every foreign key. A `set null` column MUST be nullable.
- MUST index every foreign key column; PostgreSQL does not.
- MUST name every index, unique, check, and named foreign key. `errors.ts` maps by constraint name; generated names are unstable.
- MUST use the array form `(table) => [...]` for the third argument, ordered: indexes, uniques, checks.
- MUST use `t.timestamp({ withTimezone: true })`. NEVER use a timestamp without time zone.
- MUST store money as integer minor units (`total_cents`). NEVER use float.
- MUST use `pgEnum` only for closed, stable sets; use a lookup table for sets that change.
- MUST define `updated_at` with `.$onUpdate(() => sql`now()`)`. If raw SQL updates the table, also attach a `trgfn_set_updated_at` trigger.
- MUST put reusable columns in `_shared/columns.ts`; NEVER copy-paste them between tables.
- MUST comment only the why. NEVER restate the code.

### Zod files

- MUST derive base schemas with `drizzle-zod`. NEVER hand-write a schema that repeats table columns.
- MUST add refinements only for rules the database cannot express.
- MUST `.omit()` server-owned fields on insert and update: `id`, timestamps, and any owner id taken from the session.
- MUST call `.strict()` on schemas that parse external input.
- NEVER put UI text in a schema; use message keys.

### SQL files

- MUST write one object per file, with a first-line comment stating what it is and why it exists.
- MUST schema-qualify every object (`public.agents`). NEVER use `SELECT *` in functions or views; list columns.
- MUST make every file idempotent (`CREATE OR REPLACE`, `IF NOT EXISTS`, `DROP ... IF EXISTS`).
- MUST set `SET search_path = public, pg_temp` on every function.
- MUST leave `SECURITY INVOKER` as the default. `SECURITY DEFINER` MUST carry a comment stating why.
- MUST declare volatility (`IMMUTABLE`, `STABLE`, `VOLATILE`) honestly when it is not `VOLATILE`.
- MUST raise errors with a stable snake_case message and an explicit `ERRCODE`, and add the code to an `errors.ts`.
- MUST `REVOKE ALL ON FUNCTION ... FROM PUBLIC`, then `GRANT EXECUTE` to named roles, in the function file.
- PREFER a table type or `RETURNS TABLE (...)` over `json` when the shape is fixed.
- MUST name triggers `<table>_<event>_trg`, one trigger per statement, calling a `trgfn_` function.

### Migration content

- MUST put one logical change in each migration, named `<verb>_<noun>` (`add_agents_is_active_uq`).
- MUST add a nullable column, backfill, then add `NOT NULL` on existing tables.
- MUST use `CREATE INDEX CONCURRENTLY` in a custom migration for large tables.
- MUST start a destructive migration (`DROP`, type change) with a `-- DESTRUCTIVE:` comment.

## Pattern

- Canonical example: the first table written under `packages/database/src/schema/`; replace this line with its path when created.
- Table excerpt:

```typescript
export const agentsTable = t.pgTable(
  "agents",
  {
    business_id: t
      .uuid()
      .references(() => mainProfileTable.id, { onDelete: "cascade" })
      .notNull(),
  },
  (table) => [t.index("agents_business_id_idx").on(table.business_id)],
);
```

- Zod excerpt:

```typescript
export const agentInsertSchema = createInsertSchema(agentsTable)
  .omit({ id: true, created_at: true, updated_at: true })
  .strict();

export type AgentInput = z.infer<typeof agentInsertSchema>;
```

- SQL function excerpt:

```sql
-- Activates one agent; raises agent_not_found when missing.
CREATE OR REPLACE FUNCTION public.rpc_agents_activate(p_agent_id uuid)
RETURNS void
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    UPDATE public.agents SET is_active = true WHERE id = p_agent_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'agent_not_found' USING ERRCODE = 'P0001';
    END IF;
END;
$$;
```

## Pitfalls

- Generated constraint name used in `errors.ts` -> name every constraint explicitly.
- Foreign key without an index -> add `<table>_<col>_idx`.
- `$onUpdate` missing a trigger for raw SQL updates -> add `trgfn_set_updated_at`.
- `SECURITY DEFINER` without a pinned `search_path` -> set `search_path` and comment why.
- Function executable by every role -> `REVOKE ... FROM PUBLIC` before `GRANT`.
- Hand-written zod schema drifts from the table -> derive it with `drizzle-zod`.
- Importing via `@repo/database/...` inside `packages/database/src/` -> use relative paths so Drizzle Kit resolves schema globs.
