# H.E.S. Kiosk — Astro + Sanity

Touch-screen kiosk for the lobby of the Hebrew Educational Society (H.E.S.) in Canarsie, Brooklyn. Designed for a vertical 1080×1920 display.

## Stack

- **Astro 4** (SSR via `@astrojs/node`) — serves the kiosk pages and an `/api/ask` endpoint.
- **Sanity** — content lake for Programs, Services, Events, and Calendar entries. Studio runs at `/studio`.
- **React** — used only for interactive bits (on-screen keyboard, idle attractor, Ask answer view).
- **Anthropic SDK** — `/api/ask` proxies questions to Claude with the kiosk's content as context.

## Getting started

```bash
cp .env.example .env  # fill in your keys
npm install
npm run sanity        # opens Studio at http://localhost:3333
npm run dev           # kiosk at http://localhost:4321
```

Then seed content in the Studio — at minimum add a few Programs, Services, Events, and today's Calendar entries.

## Folder layout

```
src/
  pages/
    index.astro          ← Home (tile grid)
    programs.astro
    services.astro
    events.astro
    calendar.astro
    api/ask.ts           ← POST { question } → streamed answer
  layouts/KioskLayout.astro
  components/
    Header.astro
    Footer.astro
    Hero.astro
    Tile.astro
    SectionPill.astro
    react/
      Keyboard.tsx       ← on-screen keyboard
      Attractor.tsx      ← idle screensaver
      AnswerView.tsx     ← /ask page renderer
  lib/
    sanity.ts            ← Sanity client + queries
  styles/
    tokens.css
    kiosk.css
sanity/
  schemas/               ← Program, Service, Event, CalendarEntry
sanity.config.ts         ← Studio mounted at /studio
```

## Deploying to a kiosk device

1. `npm run build` produces a Node server in `dist/`.
2. Run it under `pm2` or systemd: `node dist/server/entry.mjs`.
3. Point a fullscreen Chromium kiosk at `http://localhost:4321` (`--kiosk` flag).
4. Set the display to portrait via OS settings.

## Adding pages, components, or content types

Read **[`docs/README.md`](./docs/README.md)** first — it links to the four playbooks that make this task repeatable:

- `docs/PAGE-CREATION.md` — the full step-by-step
- `docs/DESIGN.md` — visual system rules
- `src/pages/_README.md` — page skeleton
- `src/components/_README.md` — component conventions
- `sanity/schemas/_README.md` — schema conventions

## Design system

The visual language follows the **H.E.S. Design System** — see `src/styles/tokens.css` for the full token list. Primary blue `#1A1F8F`, accent yellow `#F5C400`, CTA red `#E8363A`, warm orange `#F26522`. Display font is League Spartan; body is Montserrat (Gotham substitute).
