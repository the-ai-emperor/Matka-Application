# Animation (`framer-motion` in `packages/ui`)

Read when: adding motion to any component, creating new motion variants, or setting up `MotionProvider`.
Skip when: CSS-only transitions, loading skeletons (use `.ai/frontend/loading.md`), server code.

## Architecture

App and domain package code NEVER imports from `framer-motion` directly. All animation is applied through a single `<Motion>` component in `packages/ui` (`@repo/ui/components/composed/motion`) that accepts a `variant` prop. Variants are pre-built motion templates.

```tsx
import { Motion } from "@repo/ui/components/composed/motion";
// If `packages/ui/src/components/composed/motion/` does not exist, scaffold it in packages/ui before first use using the pattern below.

<Motion variant="fade-in"><Card /></Motion>
<Motion variant="slide-up" delay={0.1}><Panel /></Motion>
<Motion variant="stagger-children">
  {items.map(item => <Motion key={item.id} variant="appear"><Item /></Motion>)}
</Motion>
```

## Files

```
packages/ui/src/components/composed/motion/
  motion.tsx          — <Motion> component, the single export, variant-driven
  variants.ts         — all variant definitions as framer-motion Variants objects
  index.ts            — barrel: exports Motion, MotionVariant type
packages/ui/src/providers/
  motion-provider.tsx — <MotionConfig reducedMotion="user"> wrapper
```

## `<Motion>` Props

| Prop           | Type                          | Default         | Notes                           |
| -------------- | ----------------------------- | --------------- | ------------------------------- |
| `variant`      | `MotionVariant`               | required        | Variant name string             |
| `duration`     | `number` (seconds)            | variant default | Override duration               |
| `delay`        | `number` (seconds)            | `0`             | Entry delay                     |
| `staggerDelay` | `number` (seconds)            | `0.05`          | For `stagger-children` only     |
| `once`         | `boolean`                     | `true`          | Animate only first time in view |
| `as`           | `keyof JSX.IntrinsicElements` | `"div"`         | Rendered element                |
| `className`    | `string`                      | —               | Passed through                  |

## Variant Categories

Variants are organized by category. Each variant definition lives in `variants.ts` as a framer-motion `Variants` object.

| Category    | Purpose                                        | Examples                                              |
| ----------- | ---------------------------------------------- | ----------------------------------------------------- |
| **Fade**    | Opacity transitions, optionally with translate | `fade-in`, `fade-out`, `fade-up`, `fade-down`         |
| **Slide**   | Directional entry with translate + fade        | `slide-up`, `slide-down`, `slide-left`, `slide-right` |
| **Zoom**    | Scale transitions with fade                    | `zoom-in`, `zoom-out`, `zoom-in-up`                   |
| **Appear**  | General appearance effects                     | `appear` (scale+fade), `pop` (overshoot bounce)       |
| **Shadow**  | Shadow effects on mount or hover               | `shadow-lift`, `shadow-hover`                         |
| **Stagger** | Parent variant for staggered children          | `stagger-children`                                    |
| **Page**    | Page-level transition                          | `page-fade` (opacity only, 150ms)                     |

## Creating New Variants

1. Add the variant name to `MotionVariant` union type in `packages/ui/src/components/composed/motion/variants.ts`.
2. Add the framer-motion `Variants` object under the new key with `initial` and `animate` states.
3. Respect duration caps (below).
4. NEVER hardcode animation values inside `motion.tsx` — all values come from `variants.ts`.
5. Test with `prefers-reduced-motion: reduce` enabled.

## Duration Caps

MUST respect. NEVER exceed.

| Type                                      | Max                          |
| ----------------------------------------- | ---------------------------- |
| Micro-interactions (hover, press, toggle) | 150ms                        |
| Component entrance (fade, slide, zoom)    | 300ms                        |
| Within-surface page transition            | 200ms                        |
| Stagger per child                         | 50ms delay                   |
| Max staggered children per container      | 8 (total anim time <= 400ms) |

## Accessibility

- `<MotionProvider>` wraps each app with `<MotionConfig reducedMotion="user">`.
- `prefers-reduced-motion: reduce` -> framer-motion automatically suppresses all animation.
- NEVER implement custom reduced-motion logic. Let `MotionConfig` handle it.

## Rules

- NEVER import `motion` from `framer-motion` in domain packages or app feature code. Use `<Motion>` from `@repo/ui/components/composed/motion`.
- MUST `dynamic()` import `<Motion>` for below-fold content.
- NEVER animate table rows individually — reflow jank at scale.
- NEVER use `whileInView` on data tables or lists — only on marketing/landing sections.
- NEVER use `layoutId` or `AnimatePresence` for table row transitions.
- `once: true` default for entrances. NEVER re-animate on every scroll pass.
- Surface-to-surface transition = full page reload. No framer-motion involved.
- Within-surface page transition: `page-fade` variant on page root wrapper only.

## Best Practices

- Apply `stagger-children` to the parent, individual entry variants to children. Max 8 children per stagger.
- Keep motion decorative. If removing all animation breaks functionality, the component design is wrong.
- `shadow-hover` for interactive cards — gives tactile feedback without layout shift.
- Combine delay with stagger for cascading reveals: `delay={0.2}` on parent, `staggerDelay={0.05}` per child.

## Pitfalls

- Animation runs on every render -> ensure `initial`/`animate` are stable; use `once: true`.
- `whileInView` on a 200-row list -> remove; animate section wrapper instead.
- Missing `<MotionProvider>` in `apps/<app>/src/providers/app-providers.tsx` -> `reducedMotion` not respected.
- Slide on page transition -> use `page-fade` only; slides cause layout shift.
- Importing `AnimatePresence` directly -> wrap exit animations inside `<Motion>` component in `packages/ui` instead.
