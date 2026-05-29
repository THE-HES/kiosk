# H.E.S. Kiosk — AI working notes

**Read this first, every session.** Saves tokens by skipping file-discovery.

This is a 1080×1920 portrait touchscreen kiosk for the **Hebrew Educational Society** (H.E.S.) JCC in Canarsie, Brooklyn. Self-service info terminal: programs, services, events, calendar, AI-answered questions. Uses the **H.E.S. Design System** (attached to this project — already in your context).

---

## Entry point

`H.E.S. Kiosk.html` — sole HTML file. Loads scripts in this order:
1. React 18 + Babel standalone (pinned, integrity-hashed)
2. `prototype/scripts/data.js` — content (programs, services, events, calendar, suggestions)
3. Sanity config block (inline) → `prototype/scripts/sanity.js`
4. `prototype/scripts/chrome.jsx` (Icon, Header, Footer, Keyboard, Attractor, HelpModal)
5. `prototype/scripts/pages.jsx` (Hero, HomePage, GroupListPage, EventsPage, CalendarPage, AnswerPage, SectionPill, AccordionRow)
6. `prototype/scripts/app.jsx` (App root — routing, idle, scaling, reveal-burst)

CSS: `prototype/styles/kiosk.css` (imports `tokens.css`).

`astro-kiosk/` exists but is **not** the live target — production may move there later. **Edit the `prototype/` files for everything.**

---

## Critical conventions

- **Babel files don't share scope.** Every component file ends with `Object.assign(window, { … })`. New components must be exported the same way.
- **Never name a style object `styles`** — collides across files. Use `kioskStyles`, `accStyles`, etc.
- **Touch-first.** No `:hover`-only interactions. Use `:active` or explicit `.is-pressed` classes for press feedback.
- **Brand colors from tokens** (`prototype/styles/tokens.css`): `--hes-blue` #1A1F8F primary, `--hes-yellow` #F5C400 accent, `--hes-red` #E8363A CTA, `--hes-orange` #F26522, `--hes-blue-light` #4B6BFF (press states), `--hes-blue-dark` #0D1070 (shadows).
- **Fonts**: League Spartan (display, `--font-display`), Montserrat (body, `--font-body` — Gotham substitute).
- **Stage**: 1080×1920 frame absolutely positioned, scaled via JS in `app.jsx::useViewportScale()`. Don't reinvent the scaling.
- **Idle timers**: 90s on home → attractor; 60s on sub-page → return home + attractor.

---

## Routes (state in `app.jsx`)

`home | programs | services | events | calendar | answer`

`navigateTo(route, accent, x, y)` triggers a **reveal-burst** transition: a colored clip-path circle that bursts from `(x, y)` and fades, then the page slides in beneath. Always pass tap coordinates from `getBoundingClientRect()` on the clicked element so the burst originates from the tap. Accent colors live in `ACCENT_COLORS` map.

---

## Established UI patterns (don't reinvent)

| Pattern | Where | Notes |
|---|---|---|
| **Back badge** | `SectionPill` in `pages.jsx` | 72px circular deep-blue badge with white house icon, far-left of every category pill. Active state flashes `--hes-blue-light`. Title stays centered (absolutely-positioned badge). |
| **Accordion rows** | `AccordionRow` in `pages.jsx` | Programs/Services pages. Smooth height via `grid-template-rows: 0fr → 1fr` trick. Chevron rotates 180°, icon pill tilts, items stagger-fade-in via `--j` index. |
| **Reveal-burst** | `.k-reveal` in `kiosk.css` | Clip-path circle expand from tap coords. Triggered by setting `reveal` state in `app.jsx`. |
| **Page enter** | `.page-enter` | Translate-up + scale + blur cleanup. Every sub-page wraps in `<div className="k-page page-enter">`. |
| **Predictive suggestions** | `Hero` in `pages.jsx` | Live filter of `HES_DATA.suggestions` rendered as a dropdown below the search field while the keyboard is open. Tweakable via `window.__HES_TWEAK_DEFAULTS` (predictiveEnabled, maxPredictions, matchMode). |
| **Tiles** | `HomePage` in `pages.jsx` | 4-up bento grid. Pass tap coords to `navigateTo` for reveal-burst origin. |
| **On-screen keyboard** | `Keyboard` in `chrome.jsx` | qwerty + shift + backspace + Clear + space + Cancel + Ask. Slides up from bottom with backdrop. |

---

## Smart answering

`AnswerPage` calls `window.claude.complete(prompt)` with HES_DATA as grounding context. Prompt asks for HTML output + a `%%FOLLOW%%`-delimited list of 3 follow-up suggestions, rendered as chips after the answer. **No API key needed** — `window.claude` is built into the host.

---

## Sanity CMS (live data)

- **Studio**: `sanity-studio/` folder — a complete Sanity Studio you can run locally (`cd sanity-studio && npm run dev`) or deploy (`npx sanity deploy`). Project `uoo0e4f2`, dataset `production`.
- **Config** lives in `H.E.S. Kiosk.html` as `window.HES_SANITY_CONFIG = { projectId, dataset, token, apiVersion }`. Empty by default → kiosk runs on fallback data without errors.
- **Content types managed in Sanity** (full list of fields in `sanity-studio/schemas/`):
  - `kioskSettings` (singleton, _id "global") — welcome heading/subheading, help phone/address
  - `programGroup` / `serviceGroup` — accordion rows w/ icon, iconBg, items[]
  - `event` — cards on the Events page
  - `calendarEntry` — rows on Calendar page (with optional daysOfWeek filter)
  - `kioskAnalytics` — search log (append-only)
- **Reads**: `subscribeContent(cb)` — one combined GROQ query + `client.listen()` for live updates. Returns normalized `{ settings, programs, services, events, calendar }`.
- **Writes**: `logQuery(q)` — fire-and-forget `client.create({ _type: 'kioskAnalytics', query, timestamp })`. Never blocks, never throws.
- **Fallback strategy**: when Sanity returns empty / unconfigured / errors, pages use `HES_DATA` from `data.js`. Always keep `data.js` in sync as the canonical fallback.
- See `docs/sanity.md` for full schema + setup details, or `sanity-studio/README.md` for hands-on Studio setup.

---

## When the user asks for…

- **New category content** → add it in Sanity Studio (preferred) or edit `prototype/scripts/data.js` (fallback). Studio updates are live; data.js requires a reload but is faster for one-off edits.
- **New page/route** → add to `route` union in `app.jsx`, add page component to `pages.jsx`, route it in the `if/else` ladder, wrap in `<SectionPill>` + `<div className="k-page page-enter">`.
- **New animation** → check `kiosk.css` for existing keyframes first (`pageEnter`, `revealBurst`, `accIn`, `chipIn`, `staggerIn`, `bounce`, `pulse`, `drift`, `slideUp`, `blink`, `fade`).
- **New icon** → add a `case` in the `Icon` switch in `chrome.jsx` (Lucide-style 24×24 viewBox, stroke-based).
- **Tweak existing component** → respect the press-state pattern (no hover-only), use design tokens (no hardcoded hex), preserve the `data-screen-label` and `data-comment-anchor` attributes if present.
- **AI feature** → use `window.claude.complete`. Do not add OpenAI / fetch-based AI.
- **Logging/analytics** → always go through `window.HES_SANITY.logQuery`. Never localStorage (the user explicitly rejected it).

---

## Anti-patterns (user has rejected these)

- ❌ Fast-rotating, fading, or carousel-style suggestion chips. **Chips must be static.**
- ❌ localStorage analytics. **Sanity-only.**
- ❌ Standalone top-of-page back button. **Back lives inside the section pill.**
- ❌ Text-only back ("Back to Home"). **Icon-only badge.**
- ❌ Hover-only interactions on the kiosk.

---

## Deeper docs (read on-demand)

- `docs/architecture.md` — full file map, data flow, state diagram
- `docs/patterns.md` — copy-paste recipes for the established UI patterns
- `docs/sanity.md` — schema + Sanity Studio guidance
