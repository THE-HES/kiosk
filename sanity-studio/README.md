# H.E.S. Kiosk — Sanity Studio

This folder is a **complete Sanity Studio** for the kiosk. Everything you publish here flows into the live kiosk in real time via `client.listen()`.

**Project:** `uoo0e4f2`
**Dataset:** `production`

---

## First-time setup (10 min)

You only do this once, from your laptop:

```bash
# 1. Install dependencies
cd sanity-studio
npm install

# 2. Log in to Sanity (opens browser)
npx sanity login

# 3. Allow this Studio to write to your project
#    (only needed once per machine)
npx sanity init --env

# 4. Start the Studio locally
npm run dev
```

Opens at <http://localhost:3333>. You'll see the "H.E.S. Kiosk" desk in the sidebar.

---

## Seed the dataset (one-shot)

Before you start editing in the UI, import the starting content so you don't have to type it all in:

```bash
npm run seed
```

This imports `seed/seed.ndjson` into the `production` dataset, replacing anything already there. It populates:

- `kioskSettings` (one doc, `_id: "global"`) — welcome copy + 6 popular prompts
- 3 program groups, 5 items total
- 2 service groups, 7 items total
- 4 events
- 6 calendar entries

After seeding, open the Studio and start editing.

⚠️ The `--replace` flag wipes existing docs with the same IDs. Safe for first-run; remove it from `package.json` if you ever re-seed after content has changed in production.

---

## Configure CORS (one-time)

The kiosk HTML calls Sanity from the browser, so the project must whitelist the origin where the kiosk lives:

1. Go to <https://www.sanity.io/manage/project/uoo0e4f2/api>
2. Under **CORS Origins**, click **Add CORS origin**
3. Add the URL where the kiosk preview is hosted
   - For development/testing: enable **Allow credentials** and add the preview URL
   - For production: add the production URL + check **Allow credentials**
4. Save

Without this, `client.listen()` and reads will silently fail (visible in DevTools Network tab).

---

## Deploy the Studio to the web (optional)

Stop running it on localhost — host it on Sanity for free:

```bash
npx sanity deploy
```

Pick a hostname (e.g. `hes-kiosk.sanity.studio`). Then anyone with access to the project can edit from a browser, no install needed.

---

## Folder layout

```
sanity-studio/
├── README.md                 ← you are here
├── package.json              npm scripts: dev, build, deploy, seed
├── sanity.config.ts          Studio config — projectId, dataset, plugins
├── sanity.cli.ts             CLI config (so `sanity deploy` works)
├── tsconfig.json
├── structure.ts              Desk navigation (singleton + content + analytics)
├── schemas/
│   ├── index.ts              Exports all schema types
│   ├── kioskSettings.ts      Singleton — welcome copy + 6 popular prompts
│   ├── programGroup.ts       Accordion row on Programs page
│   ├── serviceGroup.ts       Accordion row on Services page
│   ├── programItem.ts        Inline object — label + description (used by both groups)
│   ├── event.ts              Event card on Events page
│   ├── calendarEntry.ts      One row on the Calendar page
│   └── kioskAnalytics.ts     Append-only search log (kiosk writes, dashboards read)
└── seed/
    └── seed.ndjson           Initial content matching the kiosk's data.js fallback
```

---

## Schema reference (what shows up where on the kiosk)

| Schema | Where it renders | Notes |
|---|---|---|
| `kioskSettings` (global) | Hero welcome lines + 6 chips under search + Help modal copy | Singleton — only ever one doc. |
| `programGroup` | Programs page accordion rows | Sort with the `order` number. Icon options match the kiosk's `<Icon>` cases. |
| `serviceGroup` | Services page accordion rows | Same shape as programGroup. |
| `event` | Events page cards | Sorts by `dateValue` (ascending). |
| `calendarEntry` | Calendar page rows | Optional `daysOfWeek` filter — empty = always show. |
| `kioskAnalytics` | Not rendered. Written by the kiosk every time a query is submitted. | Use Sanity Vision (`/vision`) or a custom dashboard to analyze. |

---

## Adding a new program / service / event

1. Open Studio (`npm run dev` or your deployed URL)
2. Click the relevant list in the sidebar (Programs, Services, Events, Calendar)
3. Click **Create** in the top-right
4. Fill in fields, click **Publish**
5. The kiosk picks it up within ~1 second — no rebuild, no deploy

---

## Editing the welcome screen

1. Open Studio → **⚙️ Kiosk Settings** in the sidebar (top item)
2. Edit `welcomeHeading`, `welcomeSubheading`, or the help phone/address
3. **Publish**
4. Kiosk Hero updates live

> Predictive suggestion text that appears under the search field is **not** in Sanity — it's a curated pool in `prototype/scripts/data.js` filtered live as the visitor types. Edit `HES_DATA.suggestions` there to change what can surface.

---

## Analytics

The kiosk writes a `kioskAnalytics` doc on every search. Use Sanity Vision to inspect:

```
*[_type=="kioskAnalytics" && timestamp > now() - 60*60*24*7] | order(timestamp desc)
```

This is the canonical source for "what are people asking?" — feed it into whatever ranking / digest pipeline the team wants (cron, sheet export, Claude API summarisation, etc.). The kiosk client itself only writes — it never reads analytics back.

---

## Removing old analytics

To keep the dataset lean, set up a cleanup job:

```bash
# Delete entries older than 30 days
npx sanity documents delete "$(npx sanity documents query '*[_type=="kioskAnalytics" && timestamp < now() - 60*60*24*30]._id' --json | jq -r '.[]')"
```

(Or a serverless cron with the JS client.)

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Studio won't start | `npm install` again; check Node 18+ |
| Kiosk doesn't update | Check CORS origin includes the preview URL |
| Writes fail | Token in kiosk HTML must have create permissions on `kioskAnalytics` |
| Singleton has multiple docs | Delete extras — only `_id: "global"` should exist |
| Vision says "No results" | Make sure you ran `npm run seed` once |
