# H.E.S. Kiosk — Design Skill & Style Guide

A complete reference for designing screens that match the kiosk we built. Written as a **skill**: anyone (designer, dev, AI) reading this should be able to produce a new screen that looks and behaves like it belongs in the same product.

This is not aspirational guidance. Every rule here is observable in the code at `astro-kiosk/src/`. If a future change contradicts a rule, either the rule updates or the change reverts.

---

## 1 · What this kiosk is

A **portrait 1080×1920 touch display** sitting in the lobby of the Hebrew Educational Society in Canarsie, Brooklyn. One visitor at a time stands ~24″ away for 20–90 seconds, taps with a finger, and leaves. They may be a 7-year-old looking for camp, a 70-year-old looking for the food pantry, or a parent in a hurry.

Every design decision flows from those constraints:

- **Portrait, fixed dimensions** → no responsive breakpoints, no scrollbars on the body, just a 1080×1920 stage scaled to fit any monitor
- **Touch only** → no hover states, no right-click, minimum 88×88px tap targets
- **Standing distance** → minimum 22px type, ideally 28–56px
- **Short attention** → one screen does one thing, no multi-step forms, never more than 4 tiles
- **Public + multi-user** → no logins, no persistent personal data, idle timer returns to splash

If a design choice would violate any of these, it is the wrong choice. Period.

---

## 2 · The page architecture

Every screen has the same skeleton. **Don't break it.**

```
┌─────────────────────────────────────────┐
│  [LOGO]            [TEMP°F ☀]           │  ← Header (persisted, ~230px tall)
│                    [Date, Time]         │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  Welcome to the H.E.S.            │  │  ← Hero card (blue, on every page)
│  │  How can we help you?             │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │ 🔍 Type your question here…  │  │  │  ← Search bar (always visible)
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
│                                         │
│       ┌─[ COLORED PILL TITLE ]─┐        │  ← Section pill (sub-pages only)
│                                         │
│  [    PAGE-SPECIFIC CONTENT     ]       │  ← .k-content (only scrollable region)
│  [                              ]       │
│  [                              ]       │
│                                         │
│           [ NEED HELP? ]                │  ← Footer (persisted, ~140px tall)
└─────────────────────────────────────────┘
```

**Required regions, top-to-bottom:**

1. **Header** — logo (left), weather + clock (right). Persists across page nav via `transition:persist`.
2. **Hero card** — blue rounded card with "Welcome to the H.E.S. / How can we help you?" and the search bar. Present on **every** screen including sub-pages. The search bar opens the on-screen keyboard.
3. **Back button** — pill at top-left, only on sub-pages. Routes to `/`.
4. **Section pill** — large colored pill announcing the page (Programs / Services / etc). Sub-pages only.
5. **Page body** — wrapped in `.k-content` if scrollable. Either a tile grid (home), grouped list, card stream, or table.
6. **Footer** — "NEED HELP?" button, opens the help modal. Persisted across page nav.

**Hidden but always present:**

- **Help modal** — overlay, opened by footer button. Phone + address.
- **Attractor splash** — full-screen blue overlay with logo + "TAP THE SCREEN TO BEGIN." Shown on first visit and after 90s idle.

---

## 3 · The viewport scaling system

The stage is **1080px × 1920px, period.** Every measurement in the design is in real pixels at that size. To fit any monitor (a 24″ portrait kiosk, your laptop browser at 1440×900, a phone), we scale the whole stage with one CSS transform:

```css
.kiosk-frame {
  position: absolute;
  top: 50%; left: 50%;
  width: 1080px; height: 1920px;
  transform: translate(-50%, -50%)
             scale(min(calc(100vw / 1080px), calc(100vh / 1920px)));
  transform-origin: center center;
}
```

That `min(...)` picks whichever dimension is the limiter — it's letterbox fit, never crop. Pure CSS, runs on first paint, no JS, no FOUC.

**Rules that follow from this:**

- **Always design at 1080×1920.** When you write `width: 56px`, you mean 56px on the actual kiosk.
- **Never use `vh`, `vw`, or `%` for sizing.** The stage already handles fit. Using viewport units inside the stage double-scales and breaks.
- **Body and HTML have `overflow: hidden`.** Only `.k-content` scrolls, and only inside its own bounds.
- **Page-level scrollbars are a bug.** If you see one, fix the content, don't enable scrolling.

---

## 4 · Color system

### 4.1 — Tokens

All colors live in `src/styles/tokens.css` as CSS custom properties. Use the tokens, never hex literals.

```
--hes-blue        #1A1F8F   primary brand, all body type on light bg, all chrome
--hes-blue-dark   #0D1070   keyboard, hero shadow, dark layering
--hes-blue-mid    #2A35C7   hover states (rare on touch)
--hes-yellow      #F5C400   PROGRAMS / accent rings / weather glyph
--hes-yellow-dark #D4A900   pressed yellow
--hes-orange      #F26522   SERVICES / warm community accent
--hes-red         #E8363A   CALENDAR / urgent CTAs / "today"
--hes-green       #2AAB47   health, prevention (sparingly)
(blue tile)       #5BC0F8   EVENTS only — this is a tile color, not a token
--hes-white       #FFFFFF   page bg, hero search bar, text on dark
--hes-off-white   #F8F7F2   secondary bg (rarely used)
```

### 4.2 — Semantic role of each accent

The four accents **carry meaning**. They are not interchangeable. Re-using a color for the wrong section breaks the visitor's mental model.

| Color | Owns | Used for |
|---|---|---|
| 🟡 Yellow `#F5C400` | **Programs** | Tile, section pill, group icons for Programs |
| 🟠 Orange `#F26522` | **Services** | Tile, section pill, group icons for Services |
| 🔵 Blue-tile `#5BC0F8` | **Events** | Tile, section pill, group icons for Events |
| 🔴 Red `#E8363A` | **Calendar / urgency** | Tile, section pill, "today" timestamps, the keyboard's Ask key |
| 🟦 Brand blue `#1A1F8F` | **Chrome + identity** | Hero card, all body text on light, logo color, header/footer text |

### 4.3 — Anti-rules

- ❌ Don't add a sixth accent. If a future content type needs a color, recycle an existing one with semantic logic.
- ❌ Don't use yellow for buttons (it's a section identity).
- ❌ Don't use red for headlines (it's reserved for "today" / urgency).
- ❌ No gradients except: the attractor backdrop dot pattern, the off-screen kiosk bezel.
- ❌ No transparency on top of imagery. Translucent overlays on photos look weak.
- ❌ Never put white text on yellow, orange, or blue-tile. Always brand blue on those backgrounds.

---

## 5 · Typography

Two families. Fixed scale. No exceptions.

```css
--font-display:  'League Spartan', sans-serif;   /* attractor headline, big numbers */
--font-body:     'Montserrat', sans-serif;       /* everything else (Gotham substitute) */
```

### 5.1 — Type scale

| Role | Size | Weight | Family | Where |
|---|---|---|---|---|
| Hero headline | **68px** | 400 + 700 mix | Montserrat | "Welcome to the H.E.S. / How can we help you?" |
| Tile label | **56px** | 700 | Montserrat | "Programs", "Services", etc |
| Attractor headline | **80px** | 700 | League Spartan | (reserved — used to say "YOUR Community Center", now logo-only) |
| Section pill | **44px** | 700 | Montserrat | "Programs", "Services" on sub-pages |
| Group title | **28px** | 700 | Montserrat | Category headings inside content |
| Search bar text | **30px** | 700 | Montserrat | The hero search field |
| Answer body | **26–28px** | 400 | Montserrat | /ask response paragraphs |
| Answer list item | **26px** | 400 | Montserrat | /ask bullet points |
| List item | **24px** | 400 (700 on labels) | Montserrat | Programs/services bullets |
| Tile sub | **22px** | 500 | Montserrat | "Camp, school, music, sports" under each tile |
| Clock / weather / date | **24px** | 700 | Montserrat | Header right side |
| Calendar cell | **26px** | 400 (600 on time) | Montserrat | Calendar table |
| Help modal body | **26px** | 400 | Montserrat | Address + hours |
| Tap-to-begin | **36px** | 700 | Montserrat | Attractor footer |
| **Minimum** | **22px** | — | — | **Hard floor. Never go smaller.** |

### 5.2 — Pairing rules

- Body type on light surfaces → **brand blue `#1A1F8F`**, never black.
- Body type on the hero (blue) → **white `#FFFFFF`**, never yellow (yellow is for accents within the hero).
- Yellow text appears **only** on the blue hero, the keyboard, the help button, and inside the attractor. Never on white.

### 5.3 — Anti-rules

- ❌ Never under 22px on a kiosk screen.
- ❌ Don't introduce a third font family.
- ❌ No italic body text (italic is only for the "quote" role from the design system, used nowhere on kiosk).
- ❌ No all-caps headlines except: "NEED HELP?", "TAP THE SCREEN TO BEGIN", section header tokens.
- ❌ No letter-spacing tricks. Use the tokens (`--tracking-tight`, etc.) or leave it default.

---

## 6 · Spacing

The frame has **56px interior padding** on every side. Everything else flows from a small set of values:

| Value | Use |
|---|---|
| **8px** | Inline icon/text gap |
| **14px** | Icon + label gap in group titles |
| **18px** | Gap between sibling pills/keys |
| **24px** | Vertical rhythm in lists |
| **36px** | Gap between sections on a sub-page |
| **48px** | Gap between hero and tile grid; tile interior padding |
| **56px** | Page edges; horizontal hero padding |
| **64px** | Vertical hero padding; list indent (to clear icon column) |
| **80px** | Gap between attractor logo and "TAP" label |

**When in doubt, add more.** Density makes a 27″ portrait screen feel cluttered fast.

### Spacing anti-rules

- ❌ Don't introduce in-between values (no 30px, no 42px). Pick the nearest token.
- ❌ Don't use negative margins to overlap.
- ❌ Don't use `margin: auto` for centering — use flex/grid.

---

## 7 · Shape

Almost every container is rounded heavily. Square corners read as "tech product" — wrong for a 100-year-old neighborhood institution.

```
--radius-md      8px      icon pills, calendar cells (subtle)
--radius-lg     16px      keyboard keys
--radius-xl     24px      (rare — small inset cards)
                48px      tiles, hero card, help modal
                56px      kiosk frame, hero card top
                pill      search bar, section pill, help button, modal CTA, back btn
```

**Pattern:** big surfaces use 48–56px radius, small chips use pill (`9999px`), keys use 16px. **There is no 8–24px range** for major shapes — we either commit to pill or commit to big-radius card.

### Shadow

Brand barely uses shadow. When we do, it's a flat colored "press" shadow (4–6px solid color), not a soft blur:

```css
box-shadow: 0 6px 0 rgba(13, 16, 112, 0.35);   /* hero — solid push */
box-shadow: 0 6px 0 rgba(0, 0, 0, 0.1);        /* tiles — subtle push */
box-shadow: 0 4px 0 rgba(0, 0, 0, 0.18);       /* keyboard keys */
```

These give the tap-target affordance without going Material-Design-floaty. On active state, the shadow shrinks to 2px and the element translates 2px down — feels like a real button press.

---

## 8 · Iconography

Lucide-style, **24×24 viewBox, 2px stroke, single color** (`currentColor`).

The full kit lives in `prototype/scripts/chrome.jsx` → `Icon` switch and is duplicated as inline SVG in the Astro pages. Allowed icons:

```
sun     cloud   rain    snow    storm     ← weather glyphs
search  clock   calendar  grid             ← UI
baby    backpack  wave    heart  users     ← content categories
help    send    x       sparkle           ← interaction
arrow-left                                 ← navigation
```

### Drawing rules for new icons

- 24×24 viewBox, never bigger
- 2px stroke for outlined icons, single fill for solid
- One color only — use `currentColor` so the icon picks up its container's color
- Round line caps and joins (`stroke-linecap="round" stroke-linejoin="round"`)
- Match the existing weight — if your new icon looks heavier or lighter than `heart` or `search`, redraw it

### Icon usage

- **Tile icons:** 84px, brand blue, sit in the bottom-right of the tile
- **Group icons:** 26px, brand blue, sit in a 44×44 colored "icon pill" beside the group title
- **Weather icon:** 44px, yellow, beside the temperature
- **Header / back button glyphs:** 22–28px, match label color

### Anti-rules

- ❌ No emoji. Ever. (Including the attractor.)
- ❌ No Font Awesome, Material Icons, or any external icon set.
- ❌ No multi-color icons. The kiosk has 4 accents — let those carry the color, not the icons.
- ❌ No icon larger than 84px outside the attractor.

---

## 9 · Motion

The kiosk has **exactly four** sanctioned animations. Everything else is instant.

| Animation | Duration | Easing | Where |
|---|---|---|---|
| `pageEnter` | 350ms | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Page body slide-up + fade on navigation |
| `slideUp` (keyboard) | 300ms | `cubic-bezier(0.2, 0.8, 0.2, 1)` | On-screen keyboard rises from bottom |
| `pulse` | 1.6s loop | `ease-in-out` | "TAP THE SCREEN TO BEGIN" opacity loop on attractor |
| `blink` | 1s steps(2) | — | Text-cursor blink in the search bar when keyboard is open |

Plus two utility transitions:

- `fade` 200–400ms — modal/attractor entry
- `drift` 30s infinite — slow diagonal drift of the dot pattern on the attractor (background ambient motion)

### Astro view transitions

Page navigation uses `<ViewTransitions />` so the body crossfades (250ms). Header + footer + attractor + help modal are marked `transition:persist` so they survive navigation without re-mounting — that's what keeps the clock from blinking.

### Anti-rules

- ❌ No hover states. Touch has no hover.
- ❌ No parallax.
- ❌ No scroll-triggered animations.
- ❌ No auto-playing video.
- ❌ No spring physics. Cubic-bezier is enough.
- ❌ No animation longer than 400ms (except the ambient ones — pulse, drift, blink — which loop).

---

## 10 · Component patterns

### 10.1 — Tile (home grid)

```html
<a class="k-tile yellow" href="/programs">
  <span>
    <div class="k-tile-label">Programs</div>
    <div class="k-tile-sub">Camp, school, music, sports</div>
  </span>
  <span class="k-tile-icon"><!-- 84px icon --></span>
</a>
```

Rules:
- 2×2 grid only. Four destinations max.
- Each tile uses one of the four accents — yellow, orange, blue, red.
- 48–56px corner radius. Solid color background. Bold label + thin sub.
- Decorative dot pattern in the top-right corner (added via `::before`).
- Active state: scale 0.985, shift down 2px, shadow shrinks.

### 10.2 — Hero card

```html
<div class="k-hero">
  <h1>
    <span class="strong">Welcome to the H.E.S.</span>
    How can we help you?
  </h1>
  <div class="k-search" id="k-search">
    <span class="k-search-icon">🔍</span>
    <span class="k-search-text placeholder">Type your question here…</span>
  </div>
</div>
```

Rules:
- Brand blue background. White type. Yellow ring on focused search bar.
- 56px radius. 64px vertical padding, 60px horizontal.
- Always present, even on sub-pages — keeps "ask anything" one tap away from everywhere.

### 10.3 — Section pill

```html
<div class="k-section-pill yellow">Programs</div>
```

Rules:
- Pill shape (`border-radius: 9999px`). Centered. 44px bold blue text.
- Background matches the tile color of the page's origin.
- One per page. Never two.

### 10.4 — Group list

```html
<div class="k-group">
  <div class="k-group-title">
    <span class="k-icon-pill" style="background:#F5C400">★</span>
    Youth & Teen Programs
  </div>
  <ul class="k-list">
    <li><span class="lbl">Summer Camp</span>: Description.</li>
  </ul>
</div>
```

Rules:
- Group title has a colored 44×44 icon pill (matches page accent) + bold blue label.
- List indents 64px (clearing the icon column).
- Each list item: blue dot bullet, bold underlined label, regular description.

### 10.5 — Calendar table

```html
<div class="k-cal-grid">
  <div class="k-cal-head">Time</div>
  <div class="k-cal-head">Event</div>
  <div class="k-cal-head">Room</div>
  <!-- repeated <div class="k-cal-cell">… -->
</div>
```

Rules:
- 3-column CSS grid. Header row has a 3px blue underline.
- Cells separated by 1px blue divider lines (10% opacity).
- Time column uses `font-weight: 600`.

### 10.6 — On-screen keyboard

- Bottom-anchored panel, slides up over the page.
- Brand blue background, 56px rounded top corners.
- Keys: 84×92px, white with brand-blue label, 16px radius.
- Special keys: shift/backspace are yellow, "Ask" is red. Space bar fills available width.
- Backdrop dims the page 35%, tapping it dismisses.

### 10.7 — Attractor (splash / idle)

- Full-frame blue overlay (`z-index: 20`).
- Big H.E.S. logo, 80px gap, "TAP THE SCREEN TO BEGIN" in yellow.
- Background: diagonal-drifting yellow dot pattern at 15% opacity.
- Shown on **first visit** and **after 90s idle**. `sessionStorage.kioskLastActive` decides — if you navigated within the last 90s, the splash is skipped.

### 10.8 — Help modal

- Centered card, 800px wide max.
- White background, 48px radius, 64px padding.
- Title: blue 44px bold. Body: blue 26px. CTA: blue pill button.
- Tap backdrop or "Got it" to dismiss.

---

## 11 · Interaction grammar

### Touch targets

- Buttons: **minimum 88×88px**
- Keyboard keys: 84×92px (special: 140 wide, 200 wide, flex for space)
- Tappable list items: ≥60px tall row
- Anything <44px is a label, not a button

### State feedback

- **Press:** `transform: translateY(2px) scale(0.985)`, shadow shrinks from 6px to 2px
- **Focus** (search bar with keyboard open): 3px yellow border + 8px yellow glow ring
- **Disabled:** don't show disabled controls. Hide them instead.

### Idle behavior

- **90 seconds** of no interaction anywhere → if on a sub-page, navigate home, then show attractor.
- The activity timestamp lives in `sessionStorage` so an internal click bypasses the splash on the next page.
- Any `mousemove / touchstart / keydown / click` resets the timer.

### Navigation

- One tap = one navigation. No long-press, no swipe gestures, no multi-finger.
- Back button always routes to `/`. There is no deep history.
- URLs are lowercase, hyphenated, max 2 levels deep.

---

## 12 · Content rules

The kiosk **shows**, it does not **explain**. Visitors are not reading articles — they're scanning for "what do I do next?"

### Copy length

- **Tile sub-label:** 1 line, ≤32 chars
- **Group title:** 1 line, ≤40 chars
- **List item description:** ≤180 chars (~2 lines at 24px)
- **Event summary:** ≤240 chars (~3 lines at 24px)
- **Answer paragraph:** ≤2 sentences before breaking into bullets

If staff want to write long-form content, that belongs on the website. Sanity's `summary` field caps at ~240 chars by convention.

### Vocabulary

- Address the visitor as "you", not "members" or "guests".
- Use program names exactly as the brand uses them (Camp Xtra, R.A.P. Room, Teen Leadership Council).
- Never use jargon or acronyms without expanding ("SNAP (food stamps)", not "SNAP").
- Phone number always with periods: **718.241.3000**.

### Tone

Warm + civic, not corporate. "Welcome to the H.E.S." not "Welcome to the Hebrew Educational Society." The greeting is one of the first things a visitor reads — it sets the whole product's voice.

---

## 13 · Accessibility floor

Even though the kiosk is touch-only and standing, basic accessibility still matters.

- **Type minimum 22px.** Anyone with mild presbyopia (~40+) should read without bending.
- **Contrast:** brand blue on white = WCAG AAA. Yellow on blue = AA Large. Don't pair yellow with white — fails contrast.
- **Tap targets ≥ 88×88.** Comfortable for arthritic fingers and kids.
- **No timing puzzles.** The 90s idle is generous and resets on any interaction.
- **`alt` text on the logo.** Even though there's no screen reader on a kiosk, mark it anyway for the dev experience.
- **`user-select: none`** on the body so accidental long-press doesn't trigger selection menus.

---

## 14 · The four page templates

Every new sub-page should fit into one of these:

1. **Tile grid** (`index.astro`) — top-level navigation. 4 tiles, 2×2.
2. **Grouped list** (`programs.astro`, `services.astro`) — taxonomy of items bundled by `group` field.
3. **Card stream** (`events.astro`) — flat list of dated cards.
4. **Tabular** (`calendar.astro`) — 3-column time-indexed data.
5. **Answer view** (`ask.astro`) — single Q&A from Claude, server-rendered HTML.

If your new screen doesn't fit any of these, **stop and design intentionally** — adding a sixth template requires a real design conversation, not improvisation.

---

## 15 · The "is this on-brand?" gut check

Five questions before merging any screen change:

1. **Could a 70-year-old read this without leaning in?** → type size, contrast
2. **Could a 7-year-old find their camp signup?** → vocabulary, tile clarity
3. **Does it look like it belongs on the same screen as `index.astro`?** → chrome, hero, pill, rhythm
4. **Did I add a sixth color, a fourth font, or a new spacing unit?** → if yes, revert
5. **Does any element flash, spin, autoplay, or otherwise demand attention?** → if yes, kill it

If all five answer correctly, ship it.

---

## 16 · Reusing this skill

This is the **H.E.S. Kiosk Skill** — copy this file as `SKILL.md` into any future kiosk-style project for a community center, library, museum, or civic space. The values change (colors, fonts, content); the structure does not.

Specifically reusable:

- The **viewport scaling system** (§3) — works for any fixed-canvas design
- The **persisted chrome** pattern (§9 Astro view transitions) — solves the clock-blink problem on any SPA-ish multi-page kiosk
- The **fallback content** pattern (`lib/content.ts`) — lets you build the design before the CMS is ready, and ship before content is seeded
- The **idle + sessionStorage** attractor (§11) — solves the "show splash on first visit only" problem cleanly
- The **on-screen keyboard** (§10.6) — drop-in for any kiosk that needs text input
- The **section accent → meaning** convention (§4.2) — pick 4 colors, assign them to taxonomies, never mix

What's **not** portable:

- The four signal-color assignments (yellow → Programs, etc.) — those are H.E.S.-specific
- The specific schemas (Program, Service, Event, CalendarEntry) — those are H.E.S. content types
- The phone number, address, and dataset names

---

## Appendix — File reference

| What to edit | Where it lives |
|---|---|
| Color tokens, type tokens | `src/styles/tokens.css` |
| All visual rules (the design system) | `src/styles/kiosk.css` |
| Header (logo + clock + weather) | `src/components/Header.astro` |
| Footer (NEED HELP?) | `src/components/Footer.astro` |
| Hero (welcome + search) | `src/components/Hero.astro` |
| Section pill | `src/components/SectionPill.astro` |
| Page shell (chrome + transitions + attractor) | `src/layouts/KioskLayout.astro` |
| Home (tile grid) | `src/pages/index.astro` |
| Sub-pages | `src/pages/programs.astro`, etc. |
| Ask endpoint (Claude) | `src/pages/api/ask.ts` |
| Sanity client + fallback logic | `src/lib/sanity.ts`, `src/lib/content.ts`, `src/lib/fallback.ts` |
| Content schemas | `sanity/schemas/*.ts` |

Read in that order and you'll have the whole product in your head in under 30 minutes.
