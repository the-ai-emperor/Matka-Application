# Chart Architecture (`packages/ui`)

Read when: building any chart, wiring chart colors to surface palette, or formatting chart tooltips.
Skip when: table column definitions, form logic, server-side aggregation.

## Architecture

Uses **shadcn/ui chart components** (Recharts under the hood) inside `packages/ui`. All chart series colors come from the active surface's `chartPalette` (or `:root` `--chart-*` tokens) via `useChartConfig()`. Charts are always lazy-loaded.

## Files

```
packages/ui/src/components/composed/charts/
  chart-container.tsx     — <ChartContainer> wrapper with surface config injection
  chart-tooltip.tsx       — custom tooltip using useFormat() for number/currency formatting
  chart-legend.tsx        — custom legend
packages/ui/src/hooks/
  use-chart-config.ts     — builds ChartConfig from surface.chartPalette / theme tokens
```

Domain/feature-specific charts live in `packages/<service>/src/components/` or `apps/<app>/src/features/<name>/components/`. They import from `@repo/ui/components/composed/charts/*` and `@repo/ui/hooks/use-chart-config`.
If `packages/ui/src/components/composed/charts/` or `packages/ui/src/hooks/use-chart-config.ts` does not exist yet, scaffold them in `packages/ui` before first use using the contracts below.

## `useChartConfig` (`@repo/ui/hooks/use-chart-config`)

```ts
useChartConfig(seriesKeys: string[], labels?: Record<string, string>): ChartConfig
```

- Maps series keys positionally to `--chart-1` through `--chart-6+`.
- Labels auto-generated from key (title-cased). Override with `labels` param.
- Reads surface palette from `surface.store` — no prop drilling.
- Colors wrap around if keys exceed palette length.

## Rules

- MUST use shadcn chart wrappers (`@repo/ui/components/composed/charts/*`). NEVER bare Recharts components in domain packages or app feature code.
- MUST lazy-load every chart: `dynamic(() => import('./...'), { ssr: false })`. Recharts does not SSR correctly.
- MUST use `<ChartSkeleton height={n}>` as fallback for every `dynamic()` chart.
- MUST source all series colors from `useChartConfig()`. NEVER hardcode chart colors.
- Tooltip/legend number formatting MUST use `useFormat()` from `@repo/ui/hooks/use-format`.
- NEVER put a full Recharts chart inside a table cell. Use inline SVG sparklines.
- Charts receive raw numeric data. Formatting happens only in tooltip and legend components.

## Dynamic Series

When series keys are determined at runtime (user picks dimensions from a dropdown):

```ts
const { seriesKeys } = useUserSelection(); // e.g. ["revenue", "quantity"]
const chartConfig = useChartConfig(seriesKeys);
```

`useChartConfig` accepts any string array at any time. Memoized by key array reference.

## Best Practices

- Keep chart components thin: receive `data`, `config`, render chart. No fetch logic.
- Use `staleTime: 0` on chart data queries if real-time refresh is needed.
- Chart height: set via the container component, not on the Recharts chart itself.
- Responsive: `<ChartContainer>` wraps `<ResponsiveContainer>` from Recharts.

## Pitfalls

- Importing Recharts directly in feature/app code -> use `@repo/ui` chart wrapper.
- Chart renders on server -> ensure `ssr: false` on `dynamic()`.
- Colors not matching theme/surface -> must come from `useChartConfig`, not hardcoded.
- Tooltip showing raw numbers -> format via `useFormat()`.
- Chart in table cell -> SVG sparkline instead.
