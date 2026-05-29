// H.E.S. Kiosk — root app. Handles routing between screens, idle attractor, keyboard,
// search submission, scaling the 1080x1920 stage to any viewport.

const { useState: aUseState, useEffect: aUseEffect, useMemo, useCallback, useRef: aUseRef } = React;

const IDLE_MS = 90 * 1000;       // 90s -> attractor
const SUBPAGE_IDLE_MS = 60 * 1000; // 60s on sub-page -> back home

// Tweak defaults live in the host HTML (one EDITMODE block per file). The host
// rewrites that block when the user changes tweaks via the toolbar so values
// survive a reload. App reads them via `window.__HES_TWEAK_DEFAULTS`.
const TWEAK_DEFAULTS = window.__HES_TWEAK_DEFAULTS || {
  predictiveEnabled: true,
  maxPredictions: 4,
  matchMode: "contains",
};

const ACCENT_COLORS = {
  yellow: "#F5C400",
  orange: "#F26522",
  blue:   "#5BC0F8",
  red:    "#E8363A",
  answer: "#1A1F8F",
  home:   "#1A1F8F",
};

function useViewportScale() {
  const [scale, setScale] = aUseState(1);
  aUseEffect(() => {
    const recalc = () => {
      const s = Math.min(window.innerWidth / 1080, window.innerHeight / 1920);
      setScale(s);
    };
    recalc();
    window.addEventListener("resize", recalc);
    return () => window.removeEventListener("resize", recalc);
  }, []);
  return scale;
}

function App() {
  const scale = useViewportScale();
  const [route, setRoute] = aUseState("home"); // home | programs | services | events | calendar | answer
  const [query, setQuery] = aUseState("");
  const [submittedQuery, setSubmittedQuery] = aUseState("");
  const [keyboardOpen, setKeyboardOpen] = aUseState(false);
  const [showHelp, setShowHelp] = aUseState(false);
  const [idle, setIdle] = aUseState(false);

  // Tweak state — uses the host's persistence protocol (postMessage to parent).
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Reveal-burst: {x, y, color, key} — key forces re-trigger on every nav
  const [reveal, setReveal] = aUseState(null);

  // Live content from Sanity. Falls back to HES_DATA when null/empty.
  const [content, setContent] = aUseState(null);
  aUseEffect(() => {
    if (!window.HES_SANITY || !window.HES_SANITY.configured) return;
    const unsub = window.HES_SANITY.subscribeContent((c) => setContent(c));
    return unsub;
  }, []);

  // Resolved data sources — Sanity if it has content, otherwise HES_DATA
  const programs = (content && content.programs && content.programs.length > 0)
    ? content.programs : window.HES_DATA.programs;
  const services = (content && content.services && content.services.length > 0)
    ? content.services : window.HES_DATA.services;
  const events = (content && content.events && content.events.length > 0)
    ? content.events : window.HES_DATA.events;
  const calendar = (content && content.calendar && content.calendar.length > 0)
    ? content.calendar : window.HES_DATA.calendar;
  const settings = (content && content.settings) || null;

  // Idle timer
  const idleRef = aUseRef(null);
  const resetIdle = useCallback(() => {
    if (idleRef.current) clearTimeout(idleRef.current);
    setIdle(false);
    const limit = route === "home" ? IDLE_MS : SUBPAGE_IDLE_MS;
    idleRef.current = setTimeout(() => {
      // Drop everything and show the attractor
      setIdle(true);
      setRoute("home");
      setQuery("");
      setKeyboardOpen(false);
      setShowHelp(false);
    }, limit);
  }, [route]);
  aUseEffect(() => { resetIdle(); }, [resetIdle, route, keyboardOpen]);

  const onAnyInteract = useCallback(() => { if (!idle) resetIdle(); }, [resetIdle, idle]);

  // Navigate with an optional reveal-burst origin
  const navigateTo = (r, accent, x, y) => {
    const color = ACCENT_COLORS[accent || r] || ACCENT_COLORS.home;
    setReveal({ x: x ?? 540, y: y ?? 960, color, key: Date.now() });
    setRoute(r);
  };

  // Fire-and-forget log to Sanity — never blocks, never throws
  const logQuery = useCallback((text) => {
    const q = (text || "").trim();
    if (!q) return;
    if (window.HES_SANITY && window.HES_SANITY.logQuery) window.HES_SANITY.logQuery(q);
  }, []);

  const openKeyboard = () => { setKeyboardOpen(true); };
  const closeKeyboard = () => { setKeyboardOpen(false); };
  const submit = () => {
    const q = query.trim();
    if (!q) return;
    logQuery(q);
    setSubmittedQuery(q);
    setKeyboardOpen(false);
    navigateTo("answer", "answer", 540, 1700);
  };
  const askDirect = (text) => {
    logQuery(text);
    setQuery(text);
    setSubmittedQuery(text);
    setKeyboardOpen(false);
    navigateTo("answer", "answer", 540, 1700);
  };
  const goHome = () => {
    setSubmittedQuery("");
    setQuery("");
    navigateTo("home", "home", 540, 80);
  };

  const hero = (
    <Hero
      query={query}
      focused={keyboardOpen}
      onTap={openKeyboard}
      onSuggest={askDirect}
      settings={settings}
      tweaks={tweaks}
    />
  );

  let page;
  if (route === "home") {
    page = <HomePage onTile={navigateTo} hero={hero} />;
  } else if (route === "programs") {
    page = <GroupListPage title="Programs" accent="yellow" groups={programs} hero={hero} onBack={goHome} />;
  } else if (route === "services") {
    page = <GroupListPage title="Services" accent="orange" groups={services} hero={hero} onBack={goHome} />;
  } else if (route === "events") {
    page = <EventsPage events={events} hero={hero} onBack={goHome} />;
  } else if (route === "calendar") {
    page = <CalendarPage rows={calendar} hero={hero} onBack={goHome} />;
  } else if (route === "answer") {
    page = <AnswerPage question={submittedQuery} hero={hero} onAsk={askDirect} onBack={goHome} content={{ programs, services, events, calendar }} />;
  }

  return (
    <div className="kiosk-viewport" onMouseMove={onAnyInteract} onClick={onAnyInteract} onTouchStart={onAnyInteract}>
      <div className="kiosk-frame" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <Header />
        {page}
        <Footer onHelp={() => setShowHelp(true)} />

        {/* Reveal-burst overlay — replays on every navigation via key */}
        {reveal && (
          <div
            key={reveal.key}
            className="k-reveal"
            style={{
              "--rx": `${reveal.x}px`,
              "--ry": `${reveal.y}px`,
              "--rc": reveal.color,
            }}
            onAnimationEnd={() => setReveal(null)}
          />
        )}

        {keyboardOpen && (
          <Keyboard
            value={query}
            onChange={setQuery}
            onClose={closeKeyboard}
            onSubmit={submit}
          />
        )}

        {showHelp && <HelpModal onClose={() => setShowHelp(false)} settings={settings} />}
        {idle && <Attractor onWake={() => { setIdle(false); resetIdle(); }} />}
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Predictive suggestions">
          <TweakToggle
            label="Show as user types"
            value={tweaks.predictiveEnabled}
            onChange={(v) => setTweak("predictiveEnabled", v)}
          />
          <TweakSlider
            label="Max results"
            value={tweaks.maxPredictions}
            min={1} max={6} step={1}
            onChange={(v) => setTweak("maxPredictions", v)}
          />
          <TweakRadio
            label="Match"
            value={tweaks.matchMode}
            options={[
              { value: "starts",   label: "Starts with" },
              { value: "contains", label: "Contains" },
            ]}
            onChange={(v) => setTweak("matchMode", v)}
          />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
