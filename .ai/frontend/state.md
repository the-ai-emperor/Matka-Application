# State Management

Read when: creating/editing Zustand stores, TanStack Query hooks, composing providers, or deciding where state lives.
Skip when: server-only code (`packages/<service>/src/server/`, actions) with no client state involvement.

## Where State Lives

```
Is it server data?              -> TanStack Query
Is it shareable / bookmarkable? -> URL via nuqs
Is it UI-only ephemeral?        -> Zustand ui.store
Is it active surface config?    -> Zustand surface.store
Is it table filter state?       -> Zustand filter.store (mirrors nuqs URL)
```

NEVER put server data in Zustand. NEVER put ephemeral UI state in the URL.

---

## Zustand Stores

### Store Files

Global UI stores live in `packages/ui/src/stores/` (`@repo/ui/stores/*`):

| Store              | Location                  | Holds                                                                                            | Never holds                   |
| ------------------ | ------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------- |
| `surface.store.ts` | `packages/ui/src/stores/` | (`settings.multi_surface === true` only) Active `SurfaceConfig`, `setSurface()`, `updateToken()` | Server data, user profile     |
| `ui.store.ts`      | `packages/ui/src/stores/` | Sidebar open/closed, active modal id, page loading flag, `isDark`, locale                        | Surface tokens, fetched data  |
| `filter.store.ts`  | `packages/ui/src/stores/` | Per-table filters keyed by `tableId` (mirror of URL)                                             | Fetched rows, pagination data |

Domain/service-scoped stores live in `packages/<service>/src/stores/` (client-safe UI state only) or app-scoped in `apps/<app>/src/features/<name>/stores/`.

### Creation Rules

- MUST use `create` with `immer` middleware for stores with nested object state.
- MUST use `subscribeWithSelector` in `ui.store` for targeted subscriptions.
- NEVER put async logic (fetch, await) inside a Zustand store. Stores are synchronous.
- One store file = one concern. NEVER combine unrelated state.
- Export the store hook only. NEVER export the raw store object.
- Initialize with sensible defaults. NEVER leave state as `undefined` where `null` or a default works.

### `surface.store.ts` Specifics

- `setSurface(config)` — called by `SurfaceProvider` on mount. Applies CSS vars.
- `updateToken(varName, value)` — live-preview for admin token editor. Applies immediately.
- NEVER call `setSurface` or `updateToken` outside `SurfaceProvider` and admin token editors.

### `ui.store.ts` Specifics

- `locale` — active locale string (e.g. `"en-IN"`). Used by `useFormat()`.
- `setLocale(locale)` — persists to `localStorage` key `locale`, updates store.
- `pageLoading` — controls full-page blur overlay.

### `filter.store.ts` Specifics

- Keyed by `tableId: string`. Each key holds `Record<filterKey, filterValue>`.
- `nuqs` is the **master**. This store mirrors URL state.
- URL change -> store updates. Store change -> `nuqs` pushes to URL.
- NEVER read filters from this store in Server Components — use `searchParams`.

---

## TanStack Query

### QueryClient Config

```ts
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 60s for reference data
      gcTime: 300_000, // 5min
      retry: 1,
      refetchOnWindowFocus: false, // SaaS — no surprise refetches
    },
  },
});
```

Override `staleTime: 0` per query for real-time/polling data.

### Rules

- MUST use TanStack Query only on the **client** side. Server Components fetch directly by calling `@repo/<service>/server` functions.
- MUST put all `useQuery`/`useMutation` calls inside `hooks/` files (`packages/<service>/src/hooks/` or `apps/<app>/src/features/<name>/hooks/`). NEVER in component bodies directly.
- MUST pass `initialData` from Server Component props to seed client cache (avoid waterfall).
- For server action mutations, use `useAction` from `next-safe-action/hooks` in the app wiring layer. Reserve `useMutation` for REST API calls.

### Query Key Conventions

Typed array tuples. NEVER strings alone.

```ts
["employees", orgId]; // list
["employees", orgId, filters]; // filtered list
["employee", employeeId]; // single record
["employees", orgId, "infinite", cursor]; // paginated
```

- Define query key factories in `packages/<service>/src/hooks/` or `apps/<app>/src/features/<name>/hooks/`.
- NEVER hardcode key strings inline in components.
- Invalidation: `queryClient.invalidateQueries({ queryKey: ["employees", orgId] })` covers all nested.

### Infinite Queries (Cursor Pagination)

MUST use `useInfiniteQuery` for paginated lists. NEVER offset.

Server returns `Page<T>: { items: T[], nextCursor: string | null }`.

### Mutations

- `onSuccess` -> invalidate relevant query keys.
- `onError` -> toast the error. NEVER swallow.

---

## Provider Composition Order

Outer -> inner in `apps/<app>/src/providers/app-providers.tsx` (composing shared providers from `@repo/ui/providers/*`):

```
<QueryProvider>           — TanStack Query client
  <MotionProvider>        — framer-motion MotionConfig
    <SurfaceProvider>     — (when settings.multi_surface === true) resolves + injects surface tokens
      <ThemeProvider>     — dark mode class on <html>
        {children}
      </ThemeProvider>
    </SurfaceProvider>
  </MotionProvider>
</QueryProvider>
```

NEVER change this order. Dependencies flow inward.

## Best Practices

- Use `useStore(store, selector)` with a **selector** always. Without a selector -> re-render on every state change.
- For TanStack Query, set `staleTime: Infinity` for truly static data (e.g. surface configs if loaded via API).
- Prefetch in Server Components, hydrate on client via `initialData`. Zero-waterfall pattern.

## Pitfalls

- Fetching data inside a Zustand action -> move to TanStack Query.
- No selector on `useStore` -> causes excess re-renders.
- Combining `surface.store` and `ui.store` -> keep separate; different lifecycles.
- Writing CSS vars in component code -> only `SurfaceProvider` writes vars.
- `refetchOnWindowFocus: true` on dashboards -> jarring re-renders; keep false.
- Same data in both Server Component and `useQuery` -> use `initialData` to avoid double-fetch.
