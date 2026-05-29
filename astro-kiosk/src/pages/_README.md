# `src/pages/` — How to add a page

Astro is file-based: every `.astro` file in this folder becomes a route. Sub-folders become URL segments. `index.astro` is `/`.

---

## The page skeleton

Copy this verbatim into `src/pages/<your-name>.astro` and fill in the four `→` markers.

```astro
---
import KioskLayout from "../layouts/KioskLayout.astro";
import Hero from "../components/Hero.astro";
import SectionPill from "../components/SectionPill.astro";
import { sanity, queries } from "../lib/sanity";

// → 1. Fetch your data server-side
const items = await sanity.fetch(queries.YOUR_QUERY_NAME);
---

<KioskLayout showBack>
  <div class="k-page">
    <Hero />

    {/* → 2. Pick ONE accent: yellow | orange | blue | red */}
    <SectionPill label="Your Page Title" accent="yellow" />

    <div class="k-content">
      {/* → 3. Render your content using k-group / k-list / k-cal-grid */}
      {items.map((it) => (
        <div class="k-group">
          <div class="k-group-title">
            <span class="k-icon-pill" style="background:#F5C400">★</span>
            {it.title}
          </div>
          <ul class="k-list">
            <li><span class="lbl">Label</span>: {it.description}</li>
          </ul>
        </div>
      ))}
    </div>
  </div>
</KioskLayout>

{/* → 4. (Optional) page-specific scripts */}
```

That's it. Don't add `<head>`, `<style>`, `<body>` — `KioskLayout` owns all chrome.

---

## Decision points

### When to use `showBack`

Every page **except `index.astro`** sets `showBack` on the layout. The back button appears next to the logo and routes to `/`. It's the only way a visitor returns home without waiting for the idle timer.

### Which `<SectionPill>` accent

The pill at the top of every sub-page colors the page's identity. Match the home tile that brought the visitor here:

- Came from the **Programs** tile (yellow) → `accent="yellow"`
- Came from the **Services** tile (orange) → `accent="orange"`
- Came from the **Events** tile (blue) → `accent="blue"`
- Came from the **Calendar** tile (red) → `accent="red"`

If your new page doesn't descend from a tile, pick the accent that **best matches its semantic meaning** (see `docs/PAGE-CREATION.md § 3.2`).

### Content containers

There are exactly **three** approved content containers. If your page needs a different one, stop and design it intentionally.

#### `.k-group` + `.k-list` — for grouped lists

```html
<div class="k-group">
  <div class="k-group-title">
    <span class="k-icon-pill" style="background:#F5C400">★</span>
    Group Heading
  </div>
  <ul class="k-list">
    <li><span class="lbl">Item Name</span>: Description body.</li>
    <li><span class="lbl">Another Item</span>: More body.</li>
  </ul>
</div>
```

#### `.k-cal-grid` — for tabular time data

```html
<div class="k-cal-grid">
  <div class="k-cal-head">Column 1</div>
  <div class="k-cal-head">Column 2</div>
  <div class="k-cal-head">Column 3</div>

  <div class="k-cal-cell time">9:30 AM</div>
  <div class="k-cal-cell">Event name</div>
  <div class="k-cal-cell">Room</div>
</div>
```

#### `.k-tiles` — for grid navigation (home only)

```html
<div class="k-tiles">
  <a class="k-tile yellow" href="/destination">…</a>
  <!-- 4 tiles max, 2x2 grid -->
</div>
```

---

## Routing rules

- **URLs are lowercase, hyphen-separated**: `/teen-leadership`, not `/TeenLeadership`.
- **Don't nest routes deeper than 2 levels**. Visitors can't manage breadcrumbs on a touchscreen. If `/services/food-pantry` feels right, you're probably designing for the web — flatten it.
- **`/api/*`** is for server endpoints only. Don't put pages there.
- **Dynamic routes (`[slug].astro`)** are fine for individual program/event detail pages, but render them in the same templates above. Don't invent a new layout per slug.

---

## Pre-merge checklist

- [ ] Page lives at the expected URL (`npm run dev` → tap through)
- [ ] `<KioskLayout>` is the outer wrapper, with `showBack` if not home
- [ ] `<Hero />` is the first child of `.k-page`
- [ ] Exactly one `<SectionPill>` with an approved accent
- [ ] All scrolling happens inside `.k-content`, never on the body
- [ ] Sanity query has been added to `src/lib/sanity.ts` (not inlined)
- [ ] Page has been touch-tested with no keyboard
- [ ] If new content type: `/api/ask` system prompt has been updated
- [ ] If new navigation target: tile or link added to a parent page
