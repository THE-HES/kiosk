// H.E.S. Kiosk — Sanity integration.
// Reads window.HES_SANITY_CONFIG (set in the host HTML) and exposes:
//   window.HES_SANITY.subscribeContent(cb)         — live updates to all content
//   window.HES_SANITY.logQuery(query)              — fire-and-forget analytics write
//
// Schema expected:
//   kioskSettings   (_id: 'global')   { welcomeHeading, welcomeSubheading, helpPhone, helpAddress }
//   kioskAnalytics                    { query: string, timestamp: datetime } — write
//
// Loads @sanity/client lazily from esm.sh so this stays a build-free kiosk.
// All failures are silent so the kiosk never lags or surfaces an error to visitors.

(function () {
  const cfg = window.HES_SANITY_CONFIG || {};
  const configured = !!(cfg.projectId && cfg.dataset);

  if (!configured) {
    // Stub the API so calling code doesn't have to null-check
    window.HES_SANITY = {
      configured: false,
      subscribeContent() { return () => {}; },
      logQuery() {},
    };
    // Helpful one-time hint in dev
    if (!window.__HES_SANITY_WARNED) {
      window.__HES_SANITY_WARNED = true;
      console.info("[H.E.S.] Sanity not configured — set window.HES_SANITY_CONFIG = { projectId, dataset, token } in the host HTML.");
    }
    return;
  }

  let clientPromise = null;
  function getClient() {
    if (clientPromise) return clientPromise;
    clientPromise = (async () => {
      try {
        const mod = await import("https://esm.sh/@sanity/client@6.22.5");
        return mod.createClient({
          projectId: cfg.projectId,
          dataset: cfg.dataset,
          apiVersion: cfg.apiVersion || "2024-01-01",
          token: cfg.token || undefined,        // required for writes
          useCdn: false,                        // listen + fresh reads need live API
          ignoreBrowserTokenWarning: true,
        });
      } catch (err) {
        // Silent: leave clientPromise rejected; subsequent calls no-op
        console.warn("[H.E.S.] Sanity client failed to load:", err);
        return null;
      }
    })();
    return clientPromise;
  }

  /* ---------- READ: subscribe to ALL kiosk content ---------- */
  // One combined query fetches settings + programs + services + events + calendar.
  // Re-fetches on every mutation of any of those types.
  // cb receives a normalized object the kiosk pages can consume directly:
  //   { settings, programs, services, events, calendar }
  const CONTENT_QUERY = `{
    "settings": *[_type == "kioskSettings" && _id == "global"][0]{
      welcomeHeading, welcomeSubheading, helpPhone, helpAddress
    },
    "programs": *[_type == "programGroup"] | order(order asc){
      "group": title, icon, iconBg, items
    },
    "services": *[_type == "serviceGroup"] | order(order asc){
      "group": title, icon, iconBg, items
    },
    "events": *[_type == "event"] | order(coalesce(order, 99999) asc, dateValue asc){
      title, "date": dateLabel, "text": body, dateValue
    },
    "calendar": *[_type == "calendarEntry"] | order(order asc){
      time, event, room, daysOfWeek
    }
  }`;

  const LISTEN_QUERY =
    '*[_type in ["kioskSettings","programGroup","serviceGroup","event","calendarEntry"]]';

  // Filter calendar entries to today's day-of-week (or always-on entries with no filter)
  function filterCalendarForToday(rows) {
    if (!Array.isArray(rows)) return [];
    const TODAY = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()];
    return rows.filter((r) => {
      if (!r.daysOfWeek || r.daysOfWeek.length === 0) return true;
      return r.daysOfWeek.includes(TODAY);
    });
  }

  function normalizeContent(data) {
    if (!data) return null;
    return {
      settings: data.settings || null,
      programs: Array.isArray(data.programs) ? data.programs : [],
      services: Array.isArray(data.services) ? data.services : [],
      events:   Array.isArray(data.events)   ? data.events   : [],
      calendar: filterCalendarForToday(data.calendar),
    };
  }

  function subscribeContent(cb) {
    let stopped = false;
    let subscription = null;

    const refetch = (client) => {
      client.fetch(CONTENT_QUERY)
        .then((data) => { if (!stopped) cb(normalizeContent(data)); })
        .catch(() => {});
    };

    getClient().then((client) => {
      if (stopped || !client) return;

      // 1) Initial fetch
      refetch(client);

      // 2) Listen to any mutation in the relevant types → re-fetch the whole bundle.
      //    Cheap: one round-trip per content change, well under 5KB payload.
      try {
        const observable = client.listen(LISTEN_QUERY, {}, {
          visibility: "query",
          events: ["mutation"],
        });
        subscription = observable.subscribe({
          next: () => { refetch(client); },
          error: () => { /* silent */ },
        });
      } catch (_) { /* silent */ }
    });

    return () => {
      stopped = true;
      try { subscription && subscription.unsubscribe(); } catch (_) {}
    };
  }

  /* ---------- WRITE: fire-and-forget analytics ---------- */
  // Never throws, never blocks the caller. Failures are swallowed.
  function logQuery(query) {
    const q = (query || "").trim();
    if (!q) return;
    if (!cfg.token) return; // can't write without a token; skip silently

    // Fire and forget — caller gets nothing back
    getClient().then((client) => {
      if (!client) return;
      try {
        client.create({
          _type: "kioskAnalytics",
          query: q,
          timestamp: new Date().toISOString(),
        }).catch(() => { /* silent */ });
      } catch (_) { /* silent */ }
    }).catch(() => { /* silent */ });
  }

  window.HES_SANITY = {
    configured: true,
    subscribeContent,
    logQuery,
  };
})();
