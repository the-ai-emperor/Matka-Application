# Loading, Blur & Lazy Loading

Read when: implementing loading states, skeletons, image blur, lazy-loading components, or page transitions.
Skip when: server action logic, DB queries, surface token configuration.

## Loading Strategy — 4+ Layers

| Layer                   | Trigger                               | Mechanism                                                |
| ----------------------- | ------------------------------------- | -------------------------------------------------------- |
| **Surface transition**  | URL to new surface (full page reload) | Native browser loading — no animation                    |
| **Within-surface page** | Navigation within surface / app       | `loading.tsx` per route + `<Motion variant="page-fade">` |
| **Async section**       | Async Server Component                | `<Suspense fallback={<SectionSkeleton />}>`              |
| **Table**               | `isLoading` prop on `<DataTable>`     | `<DataTableSkeleton>`                                    |
| **Image**               | Before image loads                    | `<Image placeholder="blur" blurDataURL={...}>`           |

## Skeleton Rules

- MUST use `animate-pulse` for all content-area loading. NEVER a spinner over data tables or sections.
- Spinner icon ONLY on action buttons (while `isExecuting`).
- Skeleton column widths MUST approximate actual column widths.
- NEVER show an empty container while data loads.

## Lazy Loading

- MUST `dynamic()` import: chart components, heavy modals, editors, framer-motion components below the fold.
- NEVER lazy-load components visible on first render (nav, page header).
- Route segments auto-lazy-load via Next.js code splitting.
- Use `loading="lazy"` on below-fold `<Image>`; `loading="eager"` + `priority` for LCP images.

## Blur / Overlay Effects

| Effect                    | Implementation                                                        |
| ------------------------- | --------------------------------------------------------------------- |
| Within-surface page fade  | `<Motion variant="page-fade">` on page root, 150ms opacity            |
| Image placeholder         | `<Image placeholder="blur" blurDataURL={...}>`                        |
| Modal backdrop            | Tailwind `backdrop-blur-sm` on overlay div                            |
| Skeleton shimmer          | `animate-pulse`                                                       |
| Button loading            | Spinner icon + `disabled`                                             |
| Full-page loading overlay | CSS `backdrop-filter: blur(4px)` on fixed div, `ui.store.pageLoading` |

## Image Blur Strategy (config-driven)

Read `settings.enable_file_uploads` in `@repo/config`:

| Setting                      | Behavior                                                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `enable_file_uploads: true`  | Logos, banners, profile images are user-uploaded. `generateBlurDataURL(src)` runs server-side (sharp). Stored alongside asset URL in DB. |
| `enable_file_uploads: false` | Assets are static or from external CDN. Build-time `blurDataURL` for local assets; generic shimmer for external URLs.                    |

`generateBlurDataURL` lives in a strictly server-only module (`@repo/core/server` or `apps/<app>/src/lib/image.server.ts` with `import "server-only"`). NEVER call in client components.

## Page Loading Overlay

For programmatic loading (waiting for background process):

- `ui.store.setPageLoading(true)` -> renders `<PageLoading>` fixed overlay with CSS blur.
- MUST call `setPageLoading(false)` in `finally`. NEVER leave overlay stuck.

## Files

```
packages/ui/src/components/feedback/
  skeleton.tsx                                       — base skeleton component
  page-loading.tsx                                   — full-page blur overlay
packages/core/src/server/image.ts (or apps/<app>/src/lib/image.server.ts) — generateBlurDataURL (server-only)
apps/<app>/src/app/.../loading.tsx                   — route segment loading UI
```

## Pitfalls

- Spinner over a data table -> use `<DataTableSkeleton>`.
- Chart not lazy-loaded -> always `dynamic(() => ..., { ssr: false })`.
- `generateBlurDataURL` in client component -> server-only; move to package `server/` or Server Component.
- Missing `loading.tsx` -> blank flash until data resolves; always add one per route segment.
- Slide animation on page transition -> fade only (`page-fade`); slides cause reflow.
