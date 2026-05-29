# H.E.S. Kiosk — Design Reference

The visual system in one page. Print it, pin it next to the build computer, refer to it before every PR.

---

## The aesthetic, in one sentence

**Civic + warm + uncluttered.** Brand-blue ground, four signal-color accents, generous spacing, big typography, no decorative chrome. Every pixel should feel like the H.E.S. — a 100-year-old neighborhood institution — and not like a tech product.

---

## Color tokens

All colors are CSS custom properties in `src/styles/tokens.css`. Use the tokens, never hex values.

### Ground

```
--hes-blue        #1A1F8F   chrome, hero, body type on light
--hes-blue-dark   #0D1070   keyboard, hero shadow
--hes-white       #FFFFFF   page background
--hes-off-white   #F8F7F2   secondary backgrounds (rarely used)
```

### Signal accents (semantic — don't mix them up)

```
--hes-yellow      #F5C400   PROGRAMS — learning, kids, youth
--hes-orange      #F26522   SERVICES — community support
(blue tile)       #5BC0F8   EVENTS — what's happening
--hes-red         #E8363A   CALENDAR — urgency, today
--hes-green       #2AAB47   health, prevention (sparingly)
```

### Anti-rules

- ❌ Don't use yellow for buttons (it's a section accent)
- ❌ Don't use red for headlines (it's "today" / urgency)
- ❌ Don't introduce a 6th color. If you need one, the design is wrong.
- ❌ No gradients except the attractor backdrop and the off-screen kiosk frame.

---

## Type

Two families. Three sizes per role. That's it.

```
Display     League Spartan       attractor headline, big numbers
Body        Montserrat (Gotham)  everything else
```

### Scale

| Role | Size | Weight |
|---|---|---|
| Hero headline | 68 | 400 mixed with 700 |
| Tile label | 56 | 700 |
| Section pill | 44 | 700 |
| Attractor "YOUR Community Center" | 80 | 700 |
| Group title | 28 | 700 |
| Answer body | 26–28 | 400 |
| List item | 24 | 400 (700 on labels) |
| Meta (clock / temp / date) | 24 | 700 |
| Minimum | 22 | — |

### Anti-rules

- ❌ Never under 22px on a kiosk screen
- ❌ Don't introduce a third font family
- ❌ No italic body text (italic is reserved for `quote` style, rarely used)
- ❌ No all-caps headlines except the "NEED HELP?" / "TAP TO BEGIN" buttons

---

## Spacing

The frame is 1080×1920 with `56px` interior padding on left and right.

| Token | Use |
|---|---|
| 8 | inline gaps |
| 16 | label / value separation |
| 24 | list item vertical rhythm |
| 36–48 | between sibling sections on a page |
| 56 | page edges, hero interior padding sides |
| 64 | hero interior padding top/bottom, list indent |

When unsure, **add more**. Density makes a 27" portrait screen feel cluttered fast.

---

## Shape

```
Tile / hero card             radius 48–56
Section pill / search bar    radius 9999 (pill / stadium)
Keyboard keys                radius 16
Button (large)               radius 9999
Icon pill                    radius 12
```

Almost every container is a pill or has a 48px+ radius. Rectilinear corners feel cold and tech-y — we want warm and institutional.

---

## Motion

The kiosk has **four** sanctioned animations:

1. **Page enter** — 350ms slide-up + fade (`page-enter`)
2. **Keyboard slide** — 300ms from bottom (`slideUp`)
3. **Attractor pulse** — 1.6s "TAP TO BEGIN" opacity loop (`pulse`)
4. **Cursor blink** — 1s on the search bar's text cursor (`blink`)

Everything else is instant. No hover transitions (touch has no hover). No parallax. No scroll-triggered reveals. The kiosk is not a portfolio site.

---

## Iconography

Lucide-inspired stroke icons, 24×24, 2px stroke, single color (`currentColor`).

Allowed icons (already drawn in `chrome.jsx → Icon`):

```
sun  search  clock  calendar  grid  baby  backpack
wave heart   users  help      send  x     sparkle
arrow-left
```

If you need a new icon: draw it 24×24, 2px stroke, no fill (or fill with currentColor if it's a solid shape like `heart`), and add it to the switch. **Don't use Font Awesome, Material Icons, or emoji.**

---

## The "is this on-brand?" gut check

Five questions before merging:

1. **Could my grandmother read this without leaning in?** (Type size)
2. **Could a 7-year-old find the camp signup?** (Vocabulary, contrast)
3. **Does it look like it belongs on the same screen as `index.astro`?** (Chrome consistency)
4. **Did I add a sixth color, a fourth font, or a new spacing unit?** (If yes, revert)
5. **Does any single element flash, spin, autoplay, or otherwise demand attention?** (If yes, kill it)

If all five answer correctly, ship it.

---

## When taste says break the rules

There's always a case. Some defensible reasons to deviate:

- A health emergency notice needs to interrupt and use full-bleed red — fine.
- A holiday closure needs imagery from a partner org — fine, treat it as an event card.
- The Senior Adult Program asks for larger type — bump to 30px body, document the exception.

Undefensible reasons:

- "I thought it would look cool with a gradient." (No.)
- "The blue felt too corporate." (It's the brand.)
- "I added an Inter fallback in case the font fails to load." (Use Montserrat fallbacks already in tokens.css.)

When in doubt, **default to the existing patterns** and ask in review.
