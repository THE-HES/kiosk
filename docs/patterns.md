# UI Patterns

Copy-paste recipes for established components. Don't redesign these unless the user explicitly asks — they've been iterated and approved.

---

## SectionPill (sub-page header with back badge)

The colored top-of-page banner. Holds a deep-blue circular back-to-home badge on the LEFT, category title CENTERED.

```jsx
function SectionPill({ title, accent, onBack }) {
  return (
    <div className={`k-section-pill ${accent}`}>
      <button className="k-pill-back" onClick={onBack} aria-label="Back to Home">
        <Icon name="home" size={36} color="#FFFFFF" stroke={2.5} />
      </button>
      <span className="k-pill-title">{title}</span>
    </div>
  );
}
```

- `accent`: `"yellow" | "orange" | "blue" | "red"`
- Badge: 72px circle, `--hes-blue` bg, white house icon, `:active` flashes `--hes-blue-light` and sinks into its drop-shadow.
- Title centers in **full pill width** (badge is `position: absolute`).

**Anti-patterns** the user has rejected:
- Text-only back ("Back to Home" label)
- Standalone back button above the pill
- Hover-only feedback

---

## Reveal-burst transition

A colored clip-path circle expands from the tap point, then fades.

```jsx
// In a tile/button onClick:
const handleTile = (route, accent) => (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const frame = e.currentTarget.closest(".kiosk-frame");
  const fRect = frame.getBoundingClientRect();
  const scale = fRect.width / 1080;
  const x = (rect.left + rect.width / 2 - fRect.left) / scale;
  const y = (rect.top + rect.height / 2 - fRect.top) / scale;
  onTile(route, accent, x, y);
};
```

In `app.jsx`:
```jsx
const ACCENT_COLORS = { yellow: "#F5C400", orange: "#F26522", blue: "#5BC0F8", red: "#E8363A", /* etc */ };
const navigateTo = (r, accent, x, y) => {
  const color = ACCENT_COLORS[accent || r] || "#1A1F8F";
  setReveal({ x: x ?? 540, y: y ?? 960, color, key: Date.now() });
  setRoute(r);
};
```

Render:
```jsx
{reveal && (
  <div
    key={reveal.key}
    className="k-reveal"
    style={{ "--rx": `${reveal.x}px`, "--ry": `${reveal.y}px`, "--rc": reveal.color }}
    onAnimationEnd={() => setReveal(null)}
  />
)}
```

CSS already in `kiosk.css` — keyframes `revealBurst`.

---

## Accordion rows (Programs / Services pages)

Smooth height animation via `grid-template-rows: 0fr → 1fr`.

```jsx
function AccordionRow({ group, open, onToggle, index }) {
  return (
    <div className={`k-acc ${open ? "is-open" : ""}`} style={{ "--i": index }}>
      <button className="k-acc-head" onClick={onToggle}>
        <span className="k-acc-icon" style={{ background: group.iconBg }}>
          <Icon name={group.icon} size={32} color="#1A1F8F" />
        </span>
        <span className="k-acc-title">{group.group}</span>
        <span className="k-acc-count">{group.items.length}</span>
        <span className="k-acc-chevron">
          <Icon name="chevron-down" size={32} color="#1A1F8F" stroke={3} />
        </span>
      </button>
      <div className="k-acc-body">
        <div className="k-acc-body-inner">
          {group.items.map((it, i) => (
            <div className="k-acc-item" key={i} style={{ "--j": i }}>
              <div className="k-acc-item-label">{it.label}</div>
              <div className="k-acc-item-text">{it.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- `--i` index → stagger entry animation
- `--j` index → stagger inner item fade-in on expand
- First row open by default in the parent: `useState(0)`

---

## Predictive suggestions (Hero)

A live filter of `HES_DATA.suggestions` rendered as a dropdown below the search field while the keyboard is open. No prewritten chips, no Sanity round-trip.

```jsx
function matchPredictions(pool, q, max, mode) {
  if (!q) return [];
  const tokens = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return pool.filter((s) => {
    const hay = s.toLowerCase();
    if (mode === "starts") {
      const first = tokens[0];
      if (!hay.startsWith(first) && !hay.includes(" " + first)) return false;
      return tokens.slice(1).every((t) => hay.includes(t));
    }
    return tokens.every((t) => hay.includes(t));
  }).slice(0, max);
}

function Hero({ query, focused, onSuggest, tweaks }) {
  const pool = (window.HES_DATA && window.HES_DATA.suggestions) || [];
  const predictions = (tweaks.predictiveEnabled !== false)
    ? matchPredictions(pool, query, tweaks.maxPredictions, tweaks.matchMode)
    : [];
  const showPredictions = focused && predictions.length > 0;
  // … render predictions in a card below the search field
}
```

`key={s}` (text-keyed) is intentional — unchanged rows stay mounted as the user types, so only newly surfaced predictions play the slide-in animation. Behaviour is controlled by `window.__HES_TWEAK_DEFAULTS` (`predictiveEnabled`, `maxPredictions`, `matchMode`) which lives in an `EDITMODE` block in the host HTML and is rewritten by the Tweaks toolbar.

---

## Onscreen keyboard

`Keyboard` in `chrome.jsx`. Layout:
- Row 1: q–p
- Row 2: a–', wide shift + a-row + wide backspace
- Row 3: z–?
- Bottom row: `Cancel` | `Clear` (yellow, disabled when empty) | `space` (flex) | `Ask` (red w/ icon)

Calling code passes `onChange`, `onClose`, `onSubmit`. The `Clear` button calls `onChange("")` — never replace this with a slow per-character backspace loop.

---

## Tiles (HomePage)

4-up bento grid: yellow `Programs`, orange `Services`, blue `Events`, red `Calendar`. Each tile:
- Lifts on hover (`translateY(-3px)` + larger shadow)
- Gloss sweep across (`::after` with mix-blend-mode overlay)
- Icon nudges up + tilts on hover
- `:active` sinks down with shrunk shadow
- Reveals burst on click → `navigateTo`

Decorative dot pattern via `::before` (radial-gradient repeat).

---

## Idle attractor

Full-screen blue cover with white logo + pulsing "TAP TO BEGIN" text. Yellow halftone-dot pattern drifts behind. Triggered automatically after timeout (see `app.jsx::resetIdle`). Tap anywhere to wake.

---

## Help modal

Centered card, blue-on-white, single "Got it" button. Triggered by `Need Help?` in footer. Backdrop click dismisses.

---

## Smart answering (AnswerPage)

Uses `window.claude.complete` with HES_DATA as grounding context. Prompt template:

```
You are the friendly kiosk assistant for [H.E.S.].
[HES_DATA injected]
Answer warmly and concretely. 1 intro sentence + up to 2 sections.
Output HTML using <p>, <h3>, <ul>, <li>, <strong> only.

After answer, append "%%FOLLOW%%" + 3 short follow-ups separated by " | "
```

Response is split on `%%FOLLOW%%` — body rendered via `dangerouslySetInnerHTML`, follow-ups rendered as tappable chips. Tapping a chip calls `askDirect(text)` which logs the new query and re-routes to answer with the new question.
