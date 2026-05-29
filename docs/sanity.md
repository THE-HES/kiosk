# Sanity Integration

The kiosk reads its content (programs, services, events, calendar, kiosk settings) from Sanity in real-time and writes every search query to an analytics log. **No build step** — Sanity client is loaded lazily from esm.sh.

---

## Configuration

In `H.E.S. Kiosk.html`, set the config block BEFORE `sanity.js` loads:

```js
window.HES_SANITY_CONFIG = {
  projectId:  "your-project-id",
  dataset:    "production",
  token:      "your-write-token",   // REQUIRED for analytics writes
  apiVersion: "2024-01-01",
};
```

Without config, `HES_SANITY.configured === false`. Reads fall back to `HES_DATA` in `data.js`; writes are skipped silently.

**Token security:** scope the write token to ONLY `kioskAnalytics` creates (custom role in Sanity). Even better — proxy writes through a Cloudflare Worker / Vercel Function so the token never reaches the client. The `logQuery` function can be swapped to `fetch('/api/log', …)` with no other changes.

---

## Schema (define these in Sanity Studio)

### `kioskSettings` — singleton, `_id: "global"`

Welcome heading/subheading and help contact info. No suggestion-chip field — visitor questions are now predicted live from `HES_DATA.suggestions` in the client, with no Sanity round-trip.

### Content types

- `programGroup` / `serviceGroup` — accordion rows w/ icon, iconBg, items[]
- `event` — cards on the Events page
- `calendarEntry` — rows on the Calendar page (optional `daysOfWeek` filter)

### `kioskAnalytics` — append-only event log

```ts
defineType({
  name: "kioskAnalytics",
  type: "document",
  fields: [
    defineField({ name: "query",     type: "string",   validation: (Rule) => Rule.required() }),
    defineField({ name: "timestamp", type: "datetime", validation: (Rule) => Rule.required() }),
  ],
  // Recommend a periodic cleanup script — these accumulate fast
})
```

---

## Client API (in kiosk code)

### `subscribeContent(cb): () => void`
- One combined GROQ query fetches settings + programs + services + events + calendar
- Calls `cb({ settings, programs, services, events, calendar })` once on initial fetch
- Re-fires on any mutation in those types via `client.listen`
- Returns an unsubscribe function — call it on component unmount
- Errors are silent

### `logQuery(query: string): void`
- Trims input, skips empty
- Skips when no token (read-only deployment)
- Fire-and-forget `client.create({ _type: 'kioskAnalytics', query, timestamp: new Date().toISOString() })`
- Never throws, never blocks, never returns a promise

---

## Predictive suggestions — NOT in Sanity

The dropdown that appears as the user types is filtered from `HES_DATA.suggestions` in `prototype/scripts/data.js`. It is intentionally NOT a Sanity field because:

- It needs to be instant (no network on every keystroke)
- The pool is a curated frontend concern, not editorial copy
- The Tweaks toolbar (`window.__HES_TWEAK_DEFAULTS`) controls behaviour, not content

To add a new predicted question, edit `data.js` and reload.

---

## Testing without Sanity

Leave config empty (or omit token). The kiosk runs entirely on `HES_DATA`. Analytics writes silently no-op.

---

## Debugging

- Check `window.HES_SANITY.configured` in DevTools — must be `true` for live updates.
- Open the Network panel: look for the `listen` SSE stream to `https://<projectId>.api.sanity.io/v…/data/listen/<dataset>?query=…`.
- Mutate a `programGroup` or `event` in Studio and watch the page rerender (no reload).
- `client.create` failures (auth, schema) show in the console only if you instrument them — the kiosk swallows them by design.
