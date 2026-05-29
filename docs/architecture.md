# Architecture

## File map

```
H.E.S. Kiosk.html                        Entry HTML — loads scripts, sets Sanity config
CLAUDE.md                                AI session brief (read first)
docs/                                    Reference docs
sanity-studio/                           Sanity Studio for editing live content
├── README.md                            Studio setup guide
├── sanity.config.ts                     Project: uoo0e4f2, dataset: production
├── schemas/                             kioskSettings, programGroup, serviceGroup, event, calendarEntry, programItem, kioskAnalytics
├── structure.ts                         Desk nav (singleton + content + analytics)
└── seed/seed.ndjson                     Initial content matching data.js fallback
prototype/
├── assets/                              Logos (full-color, white, svg+png)
├── styles/
│   ├── tokens.css                       Design system CSS custom properties
│   └── kiosk.css                        App styles (imports tokens.css)
└── scripts/
    ├── data.js                          HES_DATA: programs, services, events, calendar, suggestions (FALLBACK + predictive pool)
    ├── sanity.js                        HES_SANITY: subscribeContent, logQuery
    ├── chrome.jsx                       Icon, Header, Footer, BackButton (unused), Keyboard, Attractor, HelpModal
    ├── pages.jsx                        Hero, SectionPill, HomePage, AccordionRow, GroupListPage, EventsPage, CalendarPage, AnswerPage
    ├── tweaks-panel.jsx                 TweaksPanel + useTweaks/Tweak* primitives (from starter)
    └── app.jsx                          App root: routing, idle, scaling, reveal-burst, query submit, content subscription, tweaks
astro-kiosk/                             Future production target — DO NOT EDIT for current work
uploads/                                 User-provided source flyers/photos (read-only reference)
```

## Data flow

```
data.js  ─────────────► window.HES_DATA  ─────► consumed by every page component
                                         └────► passed to claude.complete as grounding context

H.E.S. Kiosk.html ──► window.HES_SANITY_CONFIG  ──► sanity.js exposes window.HES_SANITY
                                                                 │
                       app.subscribeContent ◄───────────────────┤  (live programs/services/events/calendar)
                       app.logQuery on submit ──────────────────►│  (fire-and-forget analytics)

window.claude.complete ◄── AnswerPage (in pages.jsx) — uses HES_DATA as system context
```

## State (App component, app.jsx)

| State | Type | Purpose |
|---|---|---|
| `route` | `'home' \| 'programs' \| 'services' \| 'events' \| 'calendar' \| 'answer'` | Active screen |
| `query` | string | Live keyboard input |
| `submittedQuery` | string | Last submitted question (passed to AnswerPage) |
| `keyboardOpen` | bool | Onscreen keyboard visibility |
| `showHelp` | bool | Help modal |
| `idle` | bool | Attractor screen visible |
| `reveal` | `{x, y, color, key} \| null` | Burst transition state — `key` re-triggers on every nav |

## Idle behavior

- `IDLE_MS = 90s` (home)
- `SUBPAGE_IDLE_MS = 60s` (programs/services/events/calendar/answer)
- Any `mousemove`, `click`, or `touchstart` resets the timer.
- On timeout: route → home, clear query, close keyboard, show attractor.

## Viewport scaling

`useViewportScale()` in `app.jsx` listens to `window.resize` and computes `Math.min(w/1080, h/1920)`. The `.kiosk-frame` element is `position: absolute; top:50%; left:50%; transform: translate(-50%, -50%) scale(s)`. Don't reinvent — call this hook from the root.

## Reveal-burst animation

1. User taps a tile. `onClick` reads `getBoundingClientRect()` of the tile and the parent `.kiosk-frame`, converts coords to the unscaled 1080×1920 space, calls `navigateTo(route, accent, x, y)`.
2. `navigateTo` sets `reveal = { x, y, color, key: Date.now() }` and changes `route`.
3. React renders `<div class="k-reveal" style="--rx; --ry; --rc">` — the `key` prop forces re-mount so the animation restarts.
4. `.k-reveal` runs `@keyframes revealBurst`: clip-path circle 0% → 160% over 0.7s, fades to opacity 0 at 100%.
5. `onAnimationEnd` clears the reveal state.
6. Meanwhile, the new page mounts behind with `.page-enter` (`@keyframes pageEnter`).
