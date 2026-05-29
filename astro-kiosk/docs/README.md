# H.E.S. Kiosk — Documentation Index

Read these in order before adding to the kiosk.

| Order | File | Purpose |
|---|---|---|
| 1 | [`SKILL.md`](./SKILL.md) | **The master reference** — full design skill & style guide based on what we actually built |
| 2 | [`SANITY-SETUP.md`](./SANITY-SETUP.md) | 10-minute walkthrough to set up the CMS |
| 3 | [`PAGE-CREATION.md`](./PAGE-CREATION.md) | The full playbook — adding a new screen |
| 4 | [`DESIGN.md`](./DESIGN.md) | Visual system — colors, type, spacing, motion, taste rules |
| 4 | [`../src/pages/_README.md`](../src/pages/_README.md) | Page skeleton + routing rules |
| 5 | [`../src/components/_README.md`](../src/components/_README.md) | Component conventions (Astro vs React) |
| 6 | [`../sanity/schemas/_README.md`](../sanity/schemas/_README.md) | Schema conventions + `/api/ask` integration |

---

## Quick links

- Live dev: `npm run dev` → http://localhost:4321
- Sanity Studio: `npm run sanity` → http://localhost:3333
- Production build: `npm run build` → `dist/server/entry.mjs`

## The repeatable workflow (TL;DR)

```
1. Read PAGE-CREATION.md
2. Pick a template (tile grid / grouped list / card stream / tabular / answer)
3. Define schema → register → seed 3 docs in Studio
4. Copy template page → fill in the 4 markers
5. Add the GROQ query in src/lib/sanity.ts
6. Update /api/ask system prompt
7. Wire navigation (tile or link)
8. Touch-test in 1080×1920 portrait
```
