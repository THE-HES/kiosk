// Page components: HomePage, GroupListPage (accordion), EventsPage, CalendarPage, AnswerPage
// Each receives navigation handlers from app.jsx. Globals exported at the bottom.

const { useState: pUseState, useEffect: pUseEffect, useRef: pUseRef } = React;

/* -------------------------------------------------- *
 *  Hero (welcome + search) — used on every page.
 *  Predictive suggestions filter from HES_DATA.suggestions as the user types.
 *  Behaviour is tweakable via window.__HES_TWEAKS (predictiveEnabled, maxPredictions, matchMode).
 * -------------------------------------------------- */
function matchPredictions(pool, q, max, mode) {
  if (!q) return [];
  const needle = q.toLowerCase().trim();
  if (!needle) return [];
  // Split on whitespace and require every token to appear somewhere.
  // 'starts' mode additionally anchors the first token to a word boundary.
  const tokens = needle.split(/\s+/).filter(Boolean);
  return pool.filter((s) => {
    const hay = s.toLowerCase();
    if (mode === "starts") {
      // first token must start the string OR follow a space; remaining tokens
      // just need to appear anywhere — keeps results forgiving for "summer ca…"
      const first = tokens[0];
      const startsOk = hay.startsWith(first) || hay.includes(" " + first);
      if (!startsOk) return false;
      return tokens.slice(1).every((t) => hay.includes(t));
    }
    return tokens.every((t) => hay.includes(t));
  }).slice(0, max);
}

function Hero({ query, onTap, focused, onSuggest, settings, tweaks }) {
  const isEmpty = !query;
  const pool = (window.HES_DATA && window.HES_DATA.suggestions) || [];
  const t = tweaks || {};
  const enabled = t.predictiveEnabled !== false;
  const max = Math.max(1, Math.min(6, t.maxPredictions || 4));
  const mode = t.matchMode || "contains"; // "contains" | "starts"

  const predictions = enabled ? matchPredictions(pool, query, max, mode) : [];
  const showPredictions = focused && predictions.length > 0;

  const heading = (settings && settings.welcomeHeading) || "Welcome to the H.E.S.";
  const subheading = (settings && settings.welcomeSubheading) || "How can we help you?";

  return (
    <div className={`k-hero ${focused ? "is-active" : ""}`}>
      <h1>
        <span className="strong">{heading}</span>
        {subheading}
      </h1>
      <div className={`k-search ${focused ? "is-focused" : ""}`} onClick={onTap}>
        <span className="k-search-icon"><Icon name="search" size={28} stroke={3} /></span>
        <span className={`k-search-text ${isEmpty ? "placeholder" : ""}`}>
          {isEmpty ? "Type your question here…" : query}
          {focused && <span className="k-search-cursor" />}
        </span>
      </div>
      {showPredictions && (
        <div className="k-predictions" role="listbox" aria-label="Suggested questions">
          {predictions.map((s, i) => (
            <button
              /* key by text so unchanged rows stay mounted and only newly
                 surfaced predictions play the slide-in animation */
              key={s}
              role="option"
              className="k-prediction"
              style={{ animationDelay: `${i * 0.04}s` }}
              onClick={(e) => { e.stopPropagation(); onSuggest(s); }}
            >
              <Icon name="sparkle" size={20} color="#F5C400" />
              <span className="k-prediction-text">{s}</span>
              <Icon name="chevron-down" size={20} color="#1A1F8F" stroke={3} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------- *
 *  Home — tile grid
 * -------------------------------------------------- */
function HomePage({ onTile, hero }) {
  // capture click coords so the reveal burst originates from the tap
  const handleTile = (route, accent) => (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const frame = e.currentTarget.closest(".kiosk-frame");
    const fRect = frame.getBoundingClientRect();
    const scale = fRect.width / 1080;
    const x = (rect.left + rect.width / 2 - fRect.left) / scale;
    const y = (rect.top + rect.height / 2 - fRect.top) / scale;
    onTile(route, accent, x, y);
  };
  return (
    <div className="k-page page-enter">
      {hero}
      <div className="k-tiles">
        <button className="k-tile yellow" onClick={handleTile("programs", "yellow")}>
          <span>
            <div className="k-tile-label">Programs</div>
            <div className="k-tile-sub">Camp, school, music, sports</div>
          </span>
          <span className="k-tile-icon"><Icon name="book" size={84} color="#1A1F8F" /></span>
        </button>
        <button className="k-tile orange" onClick={handleTile("services", "orange")}>
          <span>
            <div className="k-tile-label">Services</div>
            <div className="k-tile-sub">Food pantry, benefits, support</div>
          </span>
          <span className="k-tile-icon"><Icon name="heart-hint" size={84} color="#1A1F8F" /></span>
        </button>
        <button className="k-tile blue" onClick={handleTile("events", "blue")}>
          <span>
            <div className="k-tile-label">Events</div>
            <div className="k-tile-sub">What's coming up</div>
          </span>
          <span className="k-tile-icon"><Icon name="megaphone" size={84} color="#1A1F8F" /></span>
        </button>
        <button className="k-tile red" onClick={handleTile("calendar", "red")}>
          <span>
            <div className="k-tile-label">Calendar</div>
            <div className="k-tile-sub">Today at the H.E.S.</div>
          </span>
          <span className="k-tile-icon"><Icon name="calendar" size={84} color="#1A1F8F" /></span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------- *
 *  Accordion row — one program/service group
 * -------------------------------------------------- */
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

/* -------------------------------------------------- *
 *  SectionPill — the colored category bar at the top of each sub-page.
 *  Holds a "Back to Home" button anchored to its left edge and the
 *  category title centered.
 * -------------------------------------------------- */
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

/* -------------------------------------------------- *
 *  Group accordion page (programs / services)
 * -------------------------------------------------- */
function GroupListPage({ title, accent, groups, hero, onBack }) {
  // Default: first row open so the page never looks empty
  const [openIdx, setOpenIdx] = pUseState(0);
  return (
    <div className="k-page page-enter">
      {hero}
      <SectionPill title={title} accent={accent} onBack={onBack} />
      <div className="k-content k-content-accordion">
        {groups.map((g, gi) => (
          <AccordionRow
            key={gi}
            group={g}
            index={gi}
            open={openIdx === gi}
            onToggle={() => setOpenIdx(openIdx === gi ? -1 : gi)}
          />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------- *
 *  Events page
 * -------------------------------------------------- */
function EventsPage({ events, hero, onBack }) {
  return (
    <div className="k-page page-enter">
      {hero}
      <SectionPill title="Events" accent="blue" onBack={onBack} />
      <div className="k-content">
        {events.map((e, i) => (
          <div className="k-event-card stagger-in" key={i} style={{ "--i": i }}>
            <div className="k-event-date-chip">{e.date}</div>
            <div className="k-event-title">{e.title}</div>
            <div className="k-event-text">{e.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------- *
 *  Calendar page
 * -------------------------------------------------- */
function CalendarPage({ rows, hero, onBack }) {
  return (
    <div className="k-page page-enter">
      {hero}
      <SectionPill title="Calendar" accent="red" onBack={onBack} />
      <div className="k-content">
        <div className="k-cal-grid">
          <div className="k-cal-head"><Icon name="clock" size={32} color="#1A1F8F" stroke={2.5} /> Time</div>
          <div className="k-cal-head"><Icon name="calendar" size={32} color="#1A1F8F" stroke={2.5} /> Event</div>
          <div className="k-cal-head"><Icon name="grid" size={32} color="#1A1F8F" /> Room</div>
          {rows.map((r, i) => (
            <React.Fragment key={i}>
              <div className="k-cal-cell time stagger-in" style={{ "--i": i }}>{r.time}</div>
              <div className="k-cal-cell stagger-in" style={{ "--i": i }}>{r.event}</div>
              <div className="k-cal-cell stagger-in" style={{ "--i": i }}>{r.room}</div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------- *
 *  Answer page — chats with claude.complete
 * -------------------------------------------------- */
function AnswerPage({ question, hero, onAsk, onBack, content }) {
  const [state, setState] = pUseState({ loading: true, answer: null, follow: [] });
  const requested = pUseRef(false);

  pUseEffect(() => {
    if (requested.current) return;
    requested.current = true;

    const data = content || {
      programs: window.HES_DATA.programs,
      services: window.HES_DATA.services,
      events: window.HES_DATA.events,
      calendar: window.HES_DATA.calendar,
    };

    const ctx = `You are the friendly kiosk assistant for the Hebrew Educational Society (H.E.S.), a community center in Canarsie, Brooklyn. Address: 9502 Seaview Ave, Brooklyn, NY 11236. Phone 718.241.3000.

Programs offered:
${JSON.stringify(data.programs)}

Services offered:
${JSON.stringify(data.services)}

Upcoming events:
${JSON.stringify(data.events)}

Today's calendar:
${JSON.stringify(data.calendar)}

Answer the visitor's question warmly and concretely. Keep it short — 1 intro sentence, then up to 2 short sections with a bold heading and 1-3 bullet points each. Output HTML using <p>, <h3>, <ul>, <li>, <strong> only. Don't use markdown. Stay grounded in the data above; if you don't know, say "please ask at the front desk."

After the answer, on the LAST line, output a separator "%%FOLLOW%%" followed by 3 short follow-up question suggestions (max 8 words each) separated by " | ". Example: %%FOLLOW%%What time does it start?|How do I register?|Is there a cost?

Question: ${question}`;

    window.claude.complete(ctx).then(
      (resp) => {
        const clean = resp.replace(/^```html\s*/i, "").replace(/```$/, "").trim();
        const [body, followLine] = clean.split(/%%FOLLOW%%/);
        const follow = followLine
          ? followLine.split("|").map((s) => s.trim()).filter(Boolean).slice(0, 3)
          : [];
        setState({ loading: false, answer: body.trim(), follow });
      },
      () => {
        setState({
          loading: false,
          answer: `<p>Sorry — I'm having trouble reaching the answer service. Please ask at the front desk or call <strong>718.241.3000</strong>.</p>`,
          follow: [],
        });
      }
    );
  }, [question]);

  return (
    <div className="k-page page-enter">
      {hero}
      <SectionPill title="Answer" accent="blue" onBack={onBack} />
      <div className="k-answer">
        <div className="k-answer-q">
          <Icon name="sparkle" size={26} color="#F5C400" />
          <span>{question}</span>
        </div>
        {state.loading ? (
          <div className="k-thinking">
            <span className="k-thinking-dots"><span /><span /><span /></span>
            Looking that up for you…
          </div>
        ) : (
          <>
            <div className="k-answer-body" dangerouslySetInnerHTML={{ __html: state.answer }} />
            {state.follow.length > 0 && (
              <>
                <div className="k-followup-label">Ask a follow-up</div>
                <div className="k-suggestions-follow">
                  {state.follow.map((s, i) => (
                    <button
                      key={i}
                      className="k-chip"
                      style={{ animationDelay: `${0.1 + i * 0.06}s` }}
                      onClick={() => onAsk(s)}
                    >
                      <Icon name="sparkle" size={18} color="#F5C400" />
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { Hero, HomePage, GroupListPage, EventsPage, CalendarPage, AnswerPage });
