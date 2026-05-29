// Chrome components: header (logo + clock + weather), footer, on-screen keyboard, attractor, help modal.
// Globals exported at the bottom.

const { useState, useEffect, useRef } = React;

/* -------------------------------------------------- *
 *  Inline icon set — Lucide-style, brand strokes
 * -------------------------------------------------- */
const Icon = ({ name, size = 28, color = "currentColor", stroke = 2 }) => {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "sun":
      return <svg {...p}><circle cx="12" cy="12" r="4" fill="#F5C400" stroke="#F5C400" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="#F5C400" /></svg>;
    case "cloud":
      return <svg {...p}><path d="M17.5 19a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.6 1.6A4 4 0 0 0 6.5 19h11z" fill="#F5C400" stroke="#F5C400" /></svg>;
    case "rain":
      return <svg {...p}><path d="M17.5 15a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.6 1.6A4 4 0 0 0 6.5 15" fill="#F5C400" stroke="#F5C400" /><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" stroke="#F5C400" strokeWidth="2.5" /></svg>;
    case "snow":
      return <svg {...p}><path d="M17.5 13a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.6 1.6A4 4 0 0 0 6.5 13" fill="#F5C400" stroke="#F5C400" /><path d="M8 17v4M6 19h4M14 17v4M12 19h4" stroke="#F5C400" strokeWidth="2.5" /></svg>;
    case "storm":
      return <svg {...p}><path d="M17.5 13a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.6 1.6A4 4 0 0 0 6.5 13" fill="#F5C400" stroke="#F5C400" /><path d="M13 14l-3 5h3l-2 4 5-6h-3l2-3z" fill="#F5C400" stroke="#F5C400" strokeWidth="1.5" /></svg>;
    case "search":
      return <svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
    case "arrow-left":
      return <svg {...p}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>;
    case "clock":
      return <svg {...p} strokeWidth="2.5"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "calendar":
      return <svg {...p} strokeWidth="2.5"><path d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4H3V6z" fill="#fff" stroke="none" /><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" /></svg>;
    case "grid":
      return <svg {...p} strokeWidth="2.5"><rect x="3" y="3" width="7" height="7" rx="1" fill="currentColor" /><rect x="14" y="3" width="7" height="7" rx="1" fill="currentColor" /><rect x="3" y="14" width="7" height="7" rx="1" fill="currentColor" /><rect x="14" y="14" width="7" height="7" rx="1" fill="currentColor" /></svg>;
    case "baby":
      return <svg {...p}><circle cx="12" cy="9" r="5" fill="currentColor" stroke="currentColor" /><path d="M9 9h.01M15 9h.01M9.5 11.5s1 1.5 2.5 1.5 2.5-1.5 2.5-1.5" stroke="#1A1F8F" /><path d="M7 21v-4a5 5 0 0 1 10 0v4" fill="currentColor" stroke="currentColor" /></svg>;
    case "backpack":
      return <svg {...p}><path d="M6 8a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8z" fill="currentColor" stroke="currentColor" /><path d="M10 4V2.5M14 4V2.5M9 13h6M9 17h6" stroke="#1A1F8F" /></svg>;
    case "wave":
      return <svg {...p} strokeWidth="2.5"><path d="M2 12c2 0 2-2 5-2s3 2 5 2 2-2 5-2 3 2 5 2M2 18c2 0 2-2 5-2s3 2 5 2 2-2 5-2 3 2 5 2M2 6c2 0 2-2 5-2s3 2 5 2 2-2 5-2 3 2 5 2" /></svg>;
    case "heart":
      return <svg {...p}><path d="M12 21s-7-4.5-9.5-9C.8 8.6 2.5 4 7 4c2 0 3.5 1 5 2.5C13.5 5 15 4 17 4c4.5 0 6.2 4.6 4.5 8-2.5 4.5-9.5 9-9.5 9z" fill="currentColor" stroke="currentColor" /></svg>;
    case "users":
      return <svg {...p}><circle cx="9" cy="8" r="3.5" fill="currentColor" stroke="currentColor" /><circle cx="17" cy="9" r="2.5" fill="currentColor" stroke="currentColor" /><path d="M3 20c.5-3 3-5 6-5s5.5 2 6 5M15 20c.4-2 1.8-3.5 3.5-3.5S21.6 18 22 20" fill="currentColor" stroke="currentColor" /></svg>;
    case "help":
      return <svg {...p} strokeWidth="2.5"><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01" /></svg>;
    case "send":
      return <svg {...p} strokeWidth="2.5"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>;
    case "x":
      return <svg {...p} strokeWidth="3"><path d="M18 6 6 18M6 6l12 12" /></svg>;
    case "sparkle":
      return <svg {...p}><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" fill="currentColor" stroke="currentColor" /></svg>;
    case "chevron-down":
      return <svg {...p} strokeWidth="3"><path d="M6 9l6 6 6-6" /></svg>;
    case "home":
      return <svg {...p} strokeWidth="2.5"><path d="M3 11l9-8 9 8" /><path d="M5 10v11h14V10" /><path d="M10 21v-6h4v6" /></svg>;
    case "eraser":
      return <svg {...p} strokeWidth="2.5"><path d="M7 21h13M5 17l8-8 6 6-8 8H5v-6z" /></svg>;
    case "book":
      // Open book, two pages with a centre spine.
      return (
        <svg {...p}>
          <path d="M12 8 C9.2 5.9 5.6 5.5 2.4 6.3 V19.2 C5.6 18.4 9.2 18.9 12 21 Z" fill="currentColor" stroke="currentColor" />
          <path d="M12 8 C14.8 5.9 18.4 5.5 21.6 6.3 V19.2 C18.4 18.4 14.8 18.9 12 21 Z" fill="currentColor" stroke="currentColor" />
          <path d="M12 8.4 V21" fill="none" stroke="#fff" strokeWidth="1.1" />
          <path d="M5 9.4 C7 9.1 9.2 9.5 10.6 10.2 M5 12 C7 11.7 9.2 12.1 10.6 12.8 M5 14.6 C7 14.3 9.2 14.7 10.6 15.4" fill="none" stroke="#fff" strokeWidth="1.1" />
          <path d="M19 9.4 C17 9.1 14.8 9.5 13.4 10.2 M19 12 C17 11.7 14.8 12.1 13.4 12.8 M19 14.6 C17 14.3 14.8 14.7 13.4 15.4" fill="none" stroke="#fff" strokeWidth="1.1" />
        </svg>
      );
    case "hands":
      // Two open, cupped hands — supportive / offering gesture.
      return (
        <svg {...p}>
          <path d="M12 20.8 C9.4 20.3 6.4 19 4.6 16.7 C3.6 15.4 3 13.6 4.3 13.1 C5.1 12.8 5.8 13.5 6.3 14.3 C5.6 12.6 5.2 10.8 6.4 10.5 C7.2 10.3 7.7 11.1 8 12 C8 10.4 8.6 9.3 9.6 9.6 C10.3 9.8 10.6 10.7 10.8 11.7 C11.2 13.6 11.7 16 12 17.8 Z" fill="currentColor" stroke="currentColor" />
          <g transform="translate(24,0) scale(-1,1)">
            <path d="M12 20.8 C9.4 20.3 6.4 19 4.6 16.7 C3.6 15.4 3 13.6 4.3 13.1 C5.1 12.8 5.8 13.5 6.3 14.3 C5.6 12.6 5.2 10.8 6.4 10.5 C7.2 10.3 7.7 11.1 8 12 C8 10.4 8.6 9.3 9.6 9.6 C10.3 9.8 10.6 10.7 10.8 11.7 C11.2 13.6 11.7 16 12 17.8 Z" fill="currentColor" stroke="currentColor" />
          </g>
          <path d="M7.2 14.4 L8.2 12.6 M9 14.6 L9.6 12.4 M16.8 14.4 L15.8 12.6 M15 14.6 L14.4 12.4" fill="none" stroke="#fff" strokeWidth="0.9" />
        </svg>
      );
    case "heart-hint":
      // Solid heart with a subtle white shine in the upper-left lobe.
      return (
        <svg {...p}>
          <path d="M12 21 C12 21 3 14.5 3 8.5 C3 5.5 5.2 3.8 7.6 4.2 C9.2 4.5 10.8 5.6 12 7.4 C13.2 5.6 14.8 4.5 16.4 4.2 C18.8 3.8 21 5.5 21 8.5 C21 14.5 12 21 12 21 Z" fill="currentColor" stroke="currentColor" />
          <path d="M6.8 7.4 C6.1 8.2 6 9.4 6.4 10.4" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.85" />
        </svg>
      );
    case "megaphone":
      // Megaphone / bullhorn projecting to the right, with a hanging grip.
      return (
        <svg {...p}>
          <path d="M4 10.5 L18 5 C18.6 4.8 19 5.2 19 5.8 V18.2 C19 18.8 18.6 19.2 18 19 L4 13.5 Z" fill="currentColor" stroke="currentColor" />
          <path d="M4 10 H2.4 C1.9 10 1.5 10.4 1.5 11 V13 C1.5 13.6 1.9 14 2.4 14 H4 Z" fill="currentColor" stroke="currentColor" />
          <path d="M8 14 V17.5 A2.2 2.2 0 0 0 12.4 17.5 V15.4" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M18 6 V18" fill="none" stroke="#fff" strokeWidth="1.2" />
          <path d="M21 9 C22.2 10.6 22.2 13.4 21 15" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    default:
      return null;
  }
};

/* -------------------------------------------------- *
 *  Header — logo + weather + live date/time
 * -------------------------------------------------- */
function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 15);
    return () => clearInterval(id);
  }, []);
  return now;
}

// Map open-meteo weather codes → an icon name + label. Keep it minimal — kiosk doesn't need 30 conditions.
function weatherIconFor(code) {
  if (code === 0 || code === 1) return "sun";
  if (code === 2 || code === 3) return "cloud";
  if (code >= 45 && code <= 48) return "cloud";       // fog
  if (code >= 51 && code <= 67) return "rain";        // drizzle / rain
  if (code >= 71 && code <= 86) return "snow";
  if (code >= 95) return "storm";
  return "cloud";
}

function useWeather() {
  // ZIP 11236 — Canarsie, Brooklyn → approx 40.6395, -73.9015
  const [w, setW] = useState({ tempF: null, code: 0 });
  useEffect(() => {
    let alive = true;
    const fetchOnce = async () => {
      try {
        const r = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=40.6395&longitude=-73.9015&current=temperature_2m,weather_code&temperature_unit=fahrenheit"
        );
        if (!r.ok) return;
        const j = await r.json();
        if (!alive) return;
        const t = j?.current?.temperature_2m;
        const c = j?.current?.weather_code ?? 0;
        if (typeof t === "number") setW({ tempF: Math.round(t), code: c });
      } catch (_) { /* offline-tolerant: leave previous reading */ }
    };
    fetchOnce();
    const id = setInterval(fetchOnce, 10 * 60 * 1000); // refresh every 10 min
    return () => { alive = false; clearInterval(id); };
  }, []);
  return w;
}

function Header() {
  const now = useClock();
  const { tempF, code } = useWeather();
  const dateStr = now.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" });
  const timeStr = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const icon = weatherIconFor(code);
  return (
    <div className="k-header">
      <img className="k-logo" src={(window.__resources && window.__resources.hesLogo) || "prototype/assets/hes-logo-full.png"} alt="H.E.S. JCC — YOUR Community Center" />
      <div className="k-meta">
        <div className="k-temp">
          <span>{tempF == null ? "—" : `${tempF}°F`}</span>
          <Icon name={icon} size={44} />
        </div>
        <div className="k-datetime">{dateStr}, {timeStr}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------- *
 *  Footer — NEED HELP?
 * -------------------------------------------------- */
function Footer({ onHelp }) {
  return (
    <div className="k-footer">
      <button className="k-help" onClick={onHelp}>
        <Icon name="help" size={32} />
        NEED HELP?
      </button>
    </div>
  );
}

/* -------------------------------------------------- *
 *  Back button (sub-pages)
 * -------------------------------------------------- */
function BackButton({ onClick }) {
  return (
    <button className="k-back" onClick={onClick}>
      <Icon name="arrow-left" size={22} stroke={3} />
      Back to Home
    </button>
  );
}

/* -------------------------------------------------- *
 *  On-screen keyboard
 * -------------------------------------------------- */
const KB_ROWS = [
  ["q","w","e","r","t","y","u","i","o","p"],
  ["a","s","d","f","g","h","j","k","l","'"],
  ["z","x","c","v","b","n","m",",",".","?"],
];

function Keyboard({ value, onChange, onClose, onSubmit }) {
  const [shift, setShift] = useState(true);
  const press = (ch) => {
    const c = shift ? ch.toUpperCase() : ch;
    onChange(value + c);
    if (shift && value.length > 0) setShift(false);
  };
  const back = () => onChange(value.slice(0, -1));
  const space = () => onChange(value + " ");
  return (
    <>
      <div className="k-keyboard-backdrop" onClick={onClose} />
      <div className="k-keyboard">
        {KB_ROWS.map((row, i) => (
          <div className="k-keyboard-row" key={i}>
            {i === 2 && (
              <button className="k-key wide action" onClick={() => setShift((s) => !s)}>
                {shift ? "⇪" : "⇧"}
              </button>
            )}
            {row.map((ch) => (
              <button className="k-key" key={ch} onClick={() => press(ch)}>
                {shift ? ch.toUpperCase() : ch}
              </button>
            ))}
            {i === 2 && (
              <button className="k-key wide action" onClick={back}>⌫</button>
            )}
          </div>
        ))}
        <div className="k-keyboard-row">
          <button className="k-key wide" onClick={onClose}>Cancel</button>
          <button className="k-key wide clear" onClick={() => onChange("")} disabled={!value}>
            <Icon name="eraser" size={26} color="currentColor" stroke={2.5} /> Clear
          </button>
          <button className="k-key space" onClick={space}>space</button>
          <button className="k-key xwide send" onClick={onSubmit}>
            <Icon name="send" size={28} color="#fff" stroke={3} /> Ask
          </button>
        </div>
      </div>
    </>
  );
}

/* -------------------------------------------------- *
 *  Attractor (idle screensaver)
 * -------------------------------------------------- */
function Attractor({ onWake }) {
  return (
    <div className="k-attractor" onClick={onWake}>
      <img className="k-attractor-logo" src={(window.__resources && window.__resources.hesLogo) || "prototype/assets/hes-logo-full.png"} alt="H.E.S. JCC — YOUR Community Center" />
      <div className="tap">— TAP THE SCREEN TO BEGIN —</div>
    </div>
  );
}

/* -------------------------------------------------- *
 *  Help modal
 * -------------------------------------------------- */
function HelpModal({ onClose, settings }) {
  const phone = (settings && settings.helpPhone) || "718.241.3000";
  const address = (settings && settings.helpAddress) || "9502 Seaview Avenue, Brooklyn, NY 11236";
  return (
    <div className="k-modal-backdrop" onClick={onClose}>
      <div className="k-modal" onClick={(e) => e.stopPropagation()}>
        <h2>Need a hand?</h2>
        <p>
          Visit the front desk in the main lobby, or call the H.E.S. office at{" "}
          <strong>{phone}</strong>. Staff are here Monday – Friday, 9 AM – 7 PM.
        </p>
        <p style={{ opacity: 0.7, fontSize: 22 }}>{address}</p>
        <div className="k-modal-row">
          <button className="k-modal-btn" onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Icon, Header, Footer, BackButton, Keyboard, Attractor, HelpModal });
