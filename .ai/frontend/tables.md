# Data Tables (`packages/ui`)

Read when: building any table, defining columns, wiring filters, implementing row actions, or adding virtualization.
Skip when: chart components, form logic, server-side list queries (use `.ai/backend/`).

## Architecture

`packages/ui/src/components/data-table/` (`@repo/ui/components/data-table/*`) is **domain-free** and **props-driven**.
Column definitions live in the owning domain package (`packages/<service>/src/components/<noun>-columns.tsx`) or app feature (`apps/<app>/src/features/<name>/components/<noun>-columns.tsx`). The table never fetches data, never imports domain/app code, and never applies client-side filtering on server-fetched data.
If `packages/ui/src/components/data-table/` or `packages/ui/src/hooks/use-data-table.ts` does not exist yet, scaffold them in `packages/ui` before first use using the contracts below.

## Component Files

```
packages/ui/src/components/data-table/
  data-table.tsx                  — generic TanStack Table wrapper
  data-table-toolbar.tsx          — filter bar, search, column visibility
  data-table-pagination.tsx       — cursor-based pagination controls
  data-table-column-header.tsx    — sortable column header with indicators
  data-table-faceted-filter.tsx   — multi-select dropdown filter
  data-table-row-actions.tsx      — kebab menu for row-level actions
  data-table-skeleton.tsx         — loading skeleton matching column widths
packages/ui/src/hooks/
  use-data-table.ts               — wires TanStack Table + filter store + nuqs
```

## `data-table.tsx` Props Contract

```ts
{
  columns: ColumnDef<TData>[]
  data: TData[]
  isLoading?: boolean
  skeletonWidths?: string[]                              // skeleton column width hints
  pagination?: { nextCursor: string | null; onNextPage; onPrevPage }
  toolbar?: React.ReactNode                              // custom toolbar slot
  onRowClick?: "navigate" | "drawer"                     // row click behavior
  drawerContent?: (row: TData) => React.ReactNode        // required when "drawer"
  navigateTo?: (row: TData) => string                    // required when "navigate"
  virtualize?: boolean
  tableId: string                                        // drives filter namespacing in nuqs
}
```

---

## Filter State

**Source of truth: URL via `nuqs`.**

- Params namespaced by `tableId`: `?employees.status=active&employees.sort=name`.
- `packages/ui/src/stores/filter.store.ts` mirrors URL state. Updated reactively on URL change.
- Flow: user applies filter -> `nuqs` updates URL -> `filter.store` updates -> `useQuery` refetches.
- Two tables on the same page MUST have different `tableId` values or their filters collide.

## Sorting & Pagination

- Sorting: always server-side. Table sends `{ sortKey, sortDir }` to query. Client sorts nothing.
- Pagination: cursor-based only. NEVER offset. `Page<T>.nextCursor` drives next-page.
- Table receives `{ nextCursor, hasMore }` as props — never manages pagination internally.

## Row Actions

Each table specifies behavior via `onRowClick` prop:

| Value        | Behavior                                                           |
| ------------ | ------------------------------------------------------------------ |
| `"navigate"` | Row click -> `navigateTo(row)` -> URL changes, shell stays         |
| `"drawer"`   | Row click -> right `<Sheet>` panel opens with `drawerContent(row)` |
| `undefined`  | No row click. Kebab menu only.                                     |

- Feature/app developer picks per table. No global default.
- Row-level kebab menu (edit, delete, view) exists independently of `onRowClick`.

## Virtualization

Enable when a table fetches >200 rows in a single response. Opt-in via `virtualize` prop.
Uses `@tanstack/react-virtual` inside `data-table.tsx`. Default: off.

## Loading

- `isLoading` -> `<DataTableSkeleton>` with matching column count.
- NEVER show an empty table while loading.
- NEVER use a spinner over data tables — skeletons only.
- `skeletonWidths` hints: `["w-24", "w-48", "w-32", "w-16"]` matching approximate column widths.

---

## Column Definitions

Columns live in the **domain package** (`packages/<service>/src/components/<noun>-columns.tsx`) or **app feature** (`apps/<app>/src/features/<name>/components/<noun>-columns.tsx`).
NEVER define columns inside `packages/ui/src/components/data-table/` or inside page components.

### Rules

- Type with `ColumnDef<TDto>` where `TDto` is the domain's DTO type (`@repo/<service>/types`).
- MUST use `formatCurrency`, `formatDate`, `formatNumber` from `@repo/ui/lib/format` / `@repo/ui/hooks/use-format` in cell renderers. NEVER `.toFixed()` or `toLocaleDateString()` inline.
- NEVER put business logic in a cell renderer. Cells format and display only.
- Sortable columns: `enableSorting: true` + `<DataTableColumnHeader>` as header.
- Action column: always `id: "actions"`, placed last, right-pinned.
- ID column: left-pinned when shown.

### Column Factory Pattern

Export as a function when formatters or callbacks are needed:

```ts
export function getEmployeeColumns(
  onEdit: (id: string) => void,
): ColumnDef<EmployeeDto>[] {
  // call useFormat() if inside a component/hook context, or pass fmt as param
}
```

### Column Pinning

Set at the table level, not in column definitions:

```ts
initialState: { columnPinning: { left: ["name"], right: ["actions"] } }
```

### Inline Sparklines

For mini charts inside table cells, use lightweight inline SVG. NEVER a full Recharts chart in a cell.

## Best Practices

- URL filters = filters are bookmarkable, shareable, survive refresh.
- `initialData` from Server Component -> seed `useQuery` -> zero flash on first paint.
- One `tableId` per table instance, even when reusing the same table component with different data.

## Pitfalls

- Fetch logic inside `data-table.tsx` -> belongs in domain/app `hooks/`.
- `table.getFilteredRowModel()` on server-fetched data -> NEVER; filtering is server-side.
- Offset pagination -> cursor only.
- Missing `tableId` or same `tableId` on two tables -> filter params collide.
- Empty table flash before skeleton -> set `isLoading` before data resolves.
- Defining columns inline in a page component or inside `packages/ui` -> move to domain package or app feature `components/`.
- Row making a server fetch -> cells render only. Data must already be in DTO.
- Forgot to right-pin actions -> lost when table scrolls horizontally.
