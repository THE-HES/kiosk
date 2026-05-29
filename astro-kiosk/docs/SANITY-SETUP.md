# Sanity Setup — H.E.S. Kiosk

A 10-minute walkthrough to wire up your CMS so non-developers can edit kiosk content from a web browser.

---

## Step 1 — Create a Sanity account & project (in your browser)

1. Go to **https://www.sanity.io/manage** and sign up (free plan is enough — generous limits).
2. Click **Create new project**.
3. Name it `H.E.S. Kiosk`. Dataset name: leave as `production`. Click create.
4. On the project's dashboard, copy the **Project ID** (looks like `abc123de`).
5. In the left sidebar, go to **API → CORS Origins** and add:
   - `http://localhost:3333` (with credentials allowed) — for the Studio
   - `http://localhost:4321` (with credentials allowed) — for the kiosk

---

## Step 2 — Drop the project ID into `.env`

```bash
cd ~/Desktop/astro-kiosk

# create .env from the template
cp .env.example .env

# open in TextEdit
open -e .env
```

Fill in:

```
PUBLIC_SANITY_PROJECT_ID=abc123de        # ← paste your project ID here
PUBLIC_SANITY_DATASET=production
```

Save and close. Leave the other lines as-is for now (Anthropic key only needed for the live Ask feature).

---

## Step 3 — Run the Sanity Studio

Open a **second terminal** (leave `npm run dev` running in the first):

```bash
cd ~/Desktop/astro-kiosk
npm run sanity
```

First time it'll ask you to log in (browser opens). Then the Studio runs at:

**http://localhost:3333**

Log in, and you'll see the schema we built — Programs, Services, Events, Calendar Entries.

---

## Step 4 — Add some content

Click any document type (e.g. **Program**) → **+ New**. Fill in:

- **Title**: "Summer Camp 2026"
- **Group**: "Youth & Teen Programs"  *(items with the same group are bundled on the kiosk page)*
- **Summary**: 1–2 sentences shown on the kiosk
- **Active**: ✅ on
- **Sort**: leave at 100 (lower numbers appear first within their group)

Click **Publish** (bottom right).

Refresh `http://localhost:4321/programs` — your new entry replaces the built-in fallback content.

---

## Step 5 — Deploy the Studio (later, optional)

When you want staff to edit content from any browser (not just your laptop):

```bash
npm run sanity:deploy
```

Pick a subdomain (e.g. `hes-kiosk`). After ~30 seconds your Studio is live at:

**https://hes-kiosk.sanity.studio**

Share the URL with whoever needs to edit. Their Sanity logins are per-user (invite from sanity.io/manage → Members).

---

## How the fallback works

You'll notice the kiosk shows content **right now**, even before Sanity is set up. That's by design — `src/lib/content.ts` does this:

```
If PUBLIC_SANITY_PROJECT_ID is set AND Sanity returns documents → use those
Otherwise → use the hardcoded H.E.S. content in src/lib/fallback.ts
```

So you can:
- Run locally with no Sanity at all → fallback content shows
- Add a project ID but no documents yet → fallback still shows (empty Sanity is treated as "use fallback")
- Add even one Program → real Sanity data takes over for Programs, fallback continues for the other types
- Once you've migrated everything, you can delete `src/lib/fallback.ts`

No code changes needed at any step.

---

## Inviting other editors

1. Go to https://www.sanity.io/manage → your project → **Members**
2. **Invite member** → enter their email
3. They get an email, sign up (free), and can log into the Studio you deployed

You control their role — `Editor` is right for most staff (can edit content, can't change the schema).

---

## Troubleshooting

**`sanity dev` errors with "Configuration must contain projectId"**
The `.env` value isn't being read. Make sure:
1. The file is named exactly `.env` (with the dot, no `.txt`)
2. It's in `~/Desktop/astro-kiosk/` (next to `package.json`)
3. No spaces around the `=` sign

**Kiosk still shows fallback content after I added Sanity docs**
Hard-refresh the kiosk page (Cmd+Shift+R). If still nothing, check that the doc is **published** (not just saved as a draft) and that **Active** is checked.

**CORS error in browser console**
Add the origin to your CORS whitelist in sanity.io/manage → API → CORS Origins.

---

## What's already wired up

- ✅ Sanity client with smart fallback (`src/lib/content.ts`)
- ✅ 4 schemas: Program, Service, Event, CalendarEntry (`sanity/schemas/`)
- ✅ Studio config (`sanity.config.ts` + `sanity.cli.ts`)
- ✅ All 4 sub-pages pull live data when available
- ✅ `/api/ask` reads live Sanity content for Claude answers

Adding a 5th content type? Read [`sanity/schemas/_README.md`](../sanity/schemas/_README.md).
