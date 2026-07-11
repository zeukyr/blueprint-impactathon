# components/

Shared React components used across more than one route.

- `ui/` — presentational primitives (buttons, inputs, cards). No data fetching.
- Top level — composed components (site header, footer, nav) built from `ui/`.

Import via the `@/` alias:

```tsx
import { Button } from "@/components/ui/button";
```

**Colocation rule:** a component used by only one route belongs next to that
route in a private folder (e.g. `app/about/_components/Team.tsx`), not here.
Promote it to `components/` only once a second route needs it.
