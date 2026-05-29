# H.E.S. Kiosk — Page Creation Playbook

A repeatable recipe for adding a new screen to the kiosk. Follow it top-to-bottom and you'll end up with a page that matches the existing visual language, pulls live content from Sanity, and stays inside the touch-friendly interaction grammar already established.

> **Read this once, then keep it open while you build.** Every section ends with a checklist — if all boxes are ticked you're done.

---

## 0 · The kiosk in one paragraph

A 1080×1920 portrait touch display sitting in the H.E.S. lobby in Canarsie, Brooklyn. One visitor at a time stands in front of it for 20–90 seconds. Every screen has the **same chrome** (logo + weather + clock at top, "NEED HELP?" at the bottom) and the **same hero** (welcome card with the search bar). Body content swaps between screens. Visitors **only tap and type** — no scroll wheels, no hover states, no keyboard shortcuts. After 60–90s of inactivity the screen reverts to the attractor.

If a design choice would break any of those constraints, it's the wrong choice.

---

## 1 · Decide what kind of page you're building

Almost every new page falls into one of four templates. Pick the one you're closest to and copy it — don't start from scratch.

| Template | Use when… | Example |
|---|---|---|
| **Tile grid** | Top-level navigation, 4–6 destinations | `index.astro` |
| **Grouped list** | A taxonomy of items grouped by category | `programs.astro`, `services.astro` |
| **Card stream** | A flat list of items with dates/imagery | `events.astro` |
| **Tabular** | Time-indexed data, 3+ columns | `calendar.astro` |
| **Answer view** | Single Q&A from Claude | `ask.astro` |

If your page doesn't fit any of these, stop and ask the team — a fifth template needs a design conversation, not improvisation.

---

## 2 · Steps to add a page

### 2.1 · Decide the content model

If the page renders dynamic content, **define a Sanity schema first**. See `sanity/schemas/_README.md`. Run the Studio (`npm run sanity`) and seed at least 3 documents before you touch the frontend — designing against an empty dataset always yields layouts that break the moment real content arrives.

### 2.2 · Create the route

Astro is file-based — drop `src/pages/<name>.astro` and it's live. Use the page skeleton in `src/pages/_README.md`. Every page must:

- Wrap content in `<KioskLayout showBack>` (omit `showBack` only on home)
- Mount the `<Hero />` at the top of the page body
- Include a `<SectionPill>` with one of the 4 accent colors (yellow / orange / blue / red)
- Put scrollable content inside `.k-content` — never let the whole page scroll

### 2.3 · Pull content from Sanity

Add a query to `src/lib/sanity.ts` under the `queries` object. Server-side fetch in the page frontmatter. Don't fetch from the browser — kiosks have flaky wifi and we want a fully-rendered first paint.

### 2.4 · Wire it into navigation

If it's a top-level destination, add a tile to `index.astro`. Match an existing tile color — don't invent new tile palettes. If it's a sub-page of an existing destination, link from there.

### 2.5 · Touch-test it

Open `npm run dev`, rotate your browser DevTools to a portrait 1080×1920 device emulator, and tap through every interactive element with the **mouse only**. If you reach for the keyboard, the design has failed — keyboards are for visitors typing in the search bar, not for hidden actions.

### 2.6 · Update `/api/ask` context

Claude needs to know about your new content type. If your page introduces a new schema, add it to the `Promise.all` in `src/pages/api/ask.ts` and include it in the system prompt. Otherwise visitors asking "tell me about X" where X is your new content will get "please ask at the front desk."

---

## 3 · Design rules (non-negotiable)

These are not suggestions. They keep the kiosk feeling like one product instead of a stack of unrelated pages.

### 3.1 · Type scale

| Role | Size | Weight | Font |
|---|---|---|---|
| Hero headline | 68px | 400 + 700 mix | Montserrat |
| Tile label | 56px | 700 | Montserrat |
| Section pill | 44px | 700 | Montserrat |
| Group title | 28px | 700 | Montserrat |
| List item | 24px | 400 (700 for labels) | Montserrat |
| Answer body | 26–28px | 400 | Montserrat |
| Meta (clock, weather) | 24px | 700 | Montserrat |

**Minimum readable size on a kiosk is 22px.** No exceptions. People stand 18–36 inches away.

### 3.2 · Color use

The four accent colors **carry meaning** — don't shuffle them:

- 🟡 **Yellow** (`#F5C400`) → Programs, learning, kids
- 🟠 **Orange** (`#F26522`) → Services, community support
- 🔵 **Blue tile** (`#5BC0F8`) → Events, what's-happening
- 🔴 **Red** (`#E8363A`) → Calendar, urgency, "today"
- 🟦 **Brand blue** (`#1A1F8F`) → Always the chrome, the hero, the typography on light surfaces

Backgrounds are **white** (`--hes-white`) or **off-white** (`--hes-off-white`). Avoid full-bleed colored screens except the attractor.

### 3.3 · Spacing

The frame has `56px` outer padding on each side. Sections separate with `36–48px`. Cards have `48–64px` interior padding. Lists indent `64px` to clear the icon column.

When in doubt, use more space than feels right — the screen is huge and density makes it feel cluttered.

### 3.4 · Touch targets

- Buttons: **minimum 88×88px**
- Keyboard keys: **84×92px**
- Tappable list items: **at least 60px tall**
- Anything <44px is a label, not a button

### 3.5 · Motion

- Page entry: `page-enter` animation (350ms slide-up + fade)
- Keyboard: `slideUp` from bottom (300ms)
- Idle attractor: subtle dot-pattern drift, pulsing "tap to begin"
- **No hover states** (touch has no hover)
- **No parallax**, **no scroll-triggered animations**, **no auto-playing video**

### 3.6 · Iconography

We use a Lucide-inspired stroke set inlined as SVG (see `chrome.jsx → Icon`). When you need a new icon:

1. Try to use an existing one. There are only 4–5 you ever need.
2. If you must add one, draw it at 24×24 with a 2px stroke, single color (`currentColor`), and add it to the `Icon` switch.
3. Never inline a colored emoji. Never use Font Awesome.

### 3.7 · "Taste check" before merging

Before opening a PR ask yourself:

- Could a 70-year-old visitor with reading glasses use this? (Type size, contrast)
- Could a 7-year-old find their summer camp? (Vocabulary, tile clarity)
- Does the page look like it belongs in the same product as `index.astro`? (Chrome, hero, pill, content rhythm)
- Did I add a third tile color, a fifth font size, or a new spacing unit? (If yes, revert)
- Does it survive 5 minutes of idle without burning in any single color? (No huge solid red blocks)

---

## 4 · The repeatable workflow

```
1. Open this file and the four template files (index/programs/events/calendar).
2. Pick the closest template — copy it to src/pages/<new>.astro.
3. Define the Sanity schema in sanity/schemas/<new>.ts and add it to schemas/index.ts.
4. Add the query helper in src/lib/sanity.ts.
5. Replace the template's content block with your fields.
6. Update /api/ask system prompt if you added a new content type.
7. Add a navigation entry (tile on home, or link on a parent page).
8. Touch-test in portrait 1080×1920.
9. Update this doc if you discovered a new pattern that should be a rule.
```

Eight steps. Done.
