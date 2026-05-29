# `sanity/schemas/` — How to add a content type

Sanity stores everything the kiosk shows. Adding a new content type means three coordinated edits:

1. Define the schema here (`<type>.ts`)
2. Register it in `schemas/index.ts`
3. Add a query to `src/lib/sanity.ts`

Skip any of the three and your data either won't appear in the Studio or won't reach the kiosk.

---

## Schema skeleton

Copy this into `sanity/schemas/<your-type>.ts` and fill in the four `→` markers.

```ts
import { defineField, defineType } from "sanity";

// → 1. One-line description of what this content type is
export default defineType({
  name: "yourType",            // ← lowerCamelCase, used as the _type in GROQ
  title: "Your Type",          // ← Display name in Studio
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: r => r.required(),
    }),

    // → 2. Every content type the kiosk groups must have a `group` field
    defineField({
      name: "group",
      type: "string",
      title: "Group / Category",
      validation: r => r.required(),
    }),

    // → 3. Short kiosk-friendly summary (NOT a long article body)
    defineField({
      name: "summary",
      type: "text",
      rows: 3,
      description: "1-2 sentences shown on the kiosk screen.",
    }),

    // → 4. Visibility + ordering controls — every type needs these
    defineField({
      name: "sort",
      type: "number",
      description: "Lower numbers appear first.",
      initialValue: 100,
    }),
    defineField({
      name: "active",
      type: "boolean",
      description: "Uncheck to hide from the kiosk.",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "group" },
  },
  orderings: [
    {
      title: "Group, then sort",
      name: "groupSort",
      by: [
        { field: "group", direction: "asc" },
        { field: "sort", direction: "asc" },
      ],
    },
  ],
});
```

Then register it:

```ts
// sanity/schemas/index.ts
import yourType from "./yourType";

export const schemaTypes = [
  program,
  service,
  event,
  calendarEntry,
  yourType,   // ← add it here
];
```

And add a query:

```ts
// src/lib/sanity.ts
export const queries = {
  // …existing queries…
  yourType: `*[_type == "yourType" && active == true] | order(group asc, sort asc) {
    _id, title, group, summary
  }`,
};
```

---

## Schema design rules

### 1. Keep fields short

Kiosk visitors don't read long articles. Cap text fields at **240 characters** in the description. If staff want to write more, they're writing for the website, not the kiosk.

### 2. Always include `active` and `sort`

Every content type the kiosk shows needs:
- `active: boolean` — to hide without deleting
- `sort: number` — to order items independently of when they were created

This is non-negotiable. We've burned ourselves three times deleting content that turned out to still be relevant six months later.

### 3. Datetimes for anything time-bound

Use `datetime` (full ISO timestamp), not `date`. The kiosk shows times, and editors get a much better picker.

### 4. Images are optional on the kiosk

A `defineField({ name: "image", type: "image", options: { hotspot: true } })` is fine, but **the kiosk template must work without it** — most content types don't use imagery on screen. If the field is required, write a fallback.

### 5. Never use `slug` for kiosk content

The kiosk doesn't expose deep links to individual documents. If you find yourself adding a slug, you're probably building for the website.

### 6. Use `references`, not embedded objects

If Program A "belongs to" a Department, make `department` a `reference` field pointing to a separate `department` document. Don't inline it. The Studio handles references natively and they're queryable in GROQ.

---

## Updating `/api/ask` after adding a schema

The Ask endpoint feeds Claude a snapshot of all content so it can answer questions. After adding a new schema:

1. Add a query for it in `src/lib/sanity.ts`
2. Open `src/pages/api/ask.ts`
3. Add it to the `Promise.all([...])` fetch
4. Append a labeled block to the `system` prompt:

```ts
const [programs, services, events, yourType] = await Promise.all([
  sanity.fetch(queries.programs),
  sanity.fetch(queries.services),
  sanity.fetch(queries.upcomingEvents),
  sanity.fetch(queries.yourType),   // ← new
]);

const system = `… existing context …

YOUR TYPE (label this clearly so Claude knows what it is):
${JSON.stringify(yourType)}

…`;
```

If you skip this, visitors who ask about your new content will get the "ask at the front desk" fallback.

---

## Pre-merge checklist

- [ ] Schema file exports a `defineType` with `name`, `title`, `type: "document"`
- [ ] Has `active` and `sort` fields
- [ ] Has a `preview` block (so the Studio shows useful list items)
- [ ] Registered in `sanity/schemas/index.ts`
- [ ] Query added to `src/lib/sanity.ts`
- [ ] `/api/ask` updated if visitors might ask about this content
- [ ] At least 3 seed documents created in the Studio
- [ ] Tested on a kiosk page (don't ship a schema with nowhere to display it)
