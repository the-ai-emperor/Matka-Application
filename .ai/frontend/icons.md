# Icon System (`packages/ui`)

Read when: using icons in any component, adding dynamic icons to nav config, or setting up the icon resolver.
Skip when: surface tokens, form logic, animation variants.

## Library

**`@tabler/icons-react`** (already installed in `packages/ui`) — all icons prefixed `Icon` (e.g. `IconSettings`, `IconUsers`).

## Rules

- MUST import individually: `import { IconSettings } from "@tabler/icons-react"`. NEVER `import *`.
- NEVER pass `color` prop. Use Tailwind: `className="text-primary"`.
- NEVER `style={{ color: ... }}`.

## Sizing

| Context                         | Size        |
| ------------------------------- | ----------- |
| Inline with text                | `size={16}` |
| Button icons                    | `size={20}` |
| Nav items                       | `size={20}` |
| Page/section headings           | `size={24}` |
| Large decorative / empty states | `size={48}` |

## Dynamic Icon Resolver

`packages/ui/src/components/ui/icon.tsx` (`@repo/ui/components/ui/icon`) — resolves string slug -> Tabler component.

Maintains an **explicit import map** (not `import *`):

```ts
import {
  IconSettings,
  IconUsers,
  IconChartBar,
  IconHome,
} from "@tabler/icons-react";

const ICON_MAP = {
  settings: IconSettings,
  users: IconUsers,
  "chart-bar": IconChartBar,
  home: IconHome,
} as const;
```

Usage: `<Icon name="settings" size={20} />`

- Nav items store icon slugs as lowercase kebab-case strings.
- When adding a nav item with a new icon: add import + map entry to `packages/ui/src/components/ui/icon.tsx`.
- NEVER add icons to the map speculatively — only when actually used.
- Renders nothing silently for unknown names — always add to map first.

## Pitfalls

- Using Lucide (`from "lucide-react"`) -> MUST use Tabler. Remove Lucide if added.
- `import * as Icons from "@tabler/icons-react"` -> bundles all 5000+ icons; individual imports only.
- Dynamic icon string not in `ICON_MAP` -> renders nothing; add to map in `packages/ui/src/components/ui/icon.tsx`.
- `color="#3b82f6"` prop -> `className="text-primary"` instead.
