# `src/components/` — How to add a component

Components in this project are split by purpose:

| Folder | Tech | Use for |
|---|---|---|
| `components/*.astro` | Astro (server-rendered) | Static UI — headers, footers, cards, pills |
| `components/react/*.tsx` | React (client-hydrated) | Anything stateful — keyboard, attractor, answer view |

**Default to Astro.** Reach for React only when you genuinely need state that survives renders or interaction that touches the DOM imperatively. Every React component you add is one more JS bundle a slow kiosk has to parse.

---

## When to make a new component

You're adding a component if (and only if) **two pages will use the same markup**, or **the same markup appears twice on one page**. Otherwise inline it. Premature componentization makes the codebase harder to navigate, not easier.

If you're tempted to make a `Card.astro` that takes 8 props, you're really making a layout — put it in `layouts/` instead.

---

## Astro component skeleton

```astro
---
// → 1. Declare props with a TypeScript interface
interface Props {
  label: string;
  accent: "yellow" | "orange" | "blue" | "red";
}
const { label, accent } = Astro.props;
---

{/* → 2. Markup. No <style> blocks — everything goes in src/styles/kiosk.css */}
<div class={`k-section-pill ${accent}`}>{label}</div>
```

### Rules

- **No `<style>` blocks in components.** All CSS lives in `src/styles/kiosk.css`. This keeps the cascade predictable and lets us audit the whole visual system in one file.
- **Props are typed.** Untyped `Astro.props` access is a code smell.
- **Slots over props for content.** If your component renders user-supplied markup, use `<slot />`, not a `html` prop.
- **No client-side JS.** If you need interactivity, make it a React component in `components/react/`.

---

## React component skeleton

```tsx
import { useState } from "react";

interface Props {
  initial: string;
  onSubmit: (value: string) => void;
}

export function MyWidget({ initial, onSubmit }: Props) {
  const [value, setValue] = useState(initial);
  return (
    <div className="k-widget">
      {/* keep markup parallel to the Astro components so styles compose */}
    </div>
  );
}
```

### Rules

- **One default export per file.** Named exports for helpers only.
- **No global state libraries.** If two components need to share state, lift it. The kiosk is small.
- **No `useEffect` for fetching.** Pages fetch server-side. React components receive data via props or fetch from an `/api/*` endpoint that's already been called.
- **Mount only on the page that needs it.** Use a thin controller (see `keyboardController.ts`) so the bundle doesn't ship to pages that don't use it.

---

## Naming

- Astro: `PascalCase.astro` — `SectionPill.astro`, `EventCard.astro`
- React: `PascalCase.tsx` for the component, `camelCaseController.ts` for the mount glue
- One component per file. If you're tempted to bundle two, they're a layout.

---

## The components that already exist

| File | Purpose | Don't replace it |
|---|---|---|
| `Header.astro` | Logo + weather + live clock | Used on every page |
| `Footer.astro` | "NEED HELP?" button + modal | Used on every page |
| `Hero.astro` | "Welcome to the H.E.S." + search bar | First child of every page body |
| `SectionPill.astro` | The colored page-title pill | Pick an accent — don't add a 5th |
| `react/Keyboard.tsx` | On-screen QWERTY for the search bar | One keyboard, one place |
| `react/keyboardController.ts` | Mounts the keyboard on tap | Imported by `Hero.astro` |

When in doubt, **reuse one of these** before making a new one.
