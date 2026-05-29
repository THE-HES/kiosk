// Mounts the React on-screen keyboard when the search bar is tapped.
// Kept in a separate module so it can be lazily imported by Hero.astro.
import { createRoot } from "react-dom/client";
import { createElement, useState } from "react";

const ROWS = [
  ["q","w","e","r","t","y","u","i","o","p"],
  ["a","s","d","f","g","h","j","k","l","'"],
  ["z","x","c","v","b","n","m",",",".","?"],
];

function Keyboard({ initial, onClose }: { initial: string; onClose: () => void }) {
  const [val, setVal] = useState(initial);
  const [shift, setShift] = useState(true);
  const press = (c: string) => {
    setVal(val + (shift ? c.toUpperCase() : c));
    if (shift && val.length > 0) setShift(false);
  };
  const submit = () => {
    if (!val.trim()) return;
    window.location.href = "/ask?q=" + encodeURIComponent(val.trim());
  };
  return createElement("div", null,
    createElement("div", { className: "k-keyboard-backdrop", onClick: onClose }),
    createElement("div", { className: "k-keyboard" },
      ROWS.map((row, i) => createElement("div", { key: i, className: "k-keyboard-row" },
        i === 2 && createElement("button", { className: "k-key wide action", onClick: () => setShift(s => !s) }, shift ? "⇪" : "⇧"),
        row.map(c => createElement("button", { key: c, className: "k-key", onClick: () => press(c) }, shift ? c.toUpperCase() : c)),
        i === 2 && createElement("button", { className: "k-key wide action", onClick: () => setVal(val.slice(0, -1)) }, "⌫"),
      )),
      createElement("div", { className: "k-keyboard-row" },
        createElement("button", { className: "k-key xwide", onClick: onClose }, "Cancel"),
        createElement("button", { className: "k-key space", onClick: () => setVal(val + " ") }, "space"),
        createElement("button", { className: "k-key xwide send", onClick: submit }, "Ask →"),
      ),
    ),
    // Mirror typed value back into the search bar
    (() => {
      const txt = document.getElementById("k-search-text");
      if (txt) {
        txt.textContent = val || "Type your question here…";
        txt.className = "k-search-text " + (val ? "" : "placeholder");
      }
      return null;
    })()
  );
}

export function attach() {
  const search = document.getElementById("k-search");
  const mount = document.getElementById("k-keyboard-mount");
  if (!search || !mount) return;
  let root: ReturnType<typeof createRoot> | null = null;
  search.addEventListener("click", () => {
    if (root) return;
    search.classList.add("is-focused");
    root = createRoot(mount);
    root.render(createElement(Keyboard, { initial: "", onClose: () => {
      search.classList.remove("is-focused");
      root?.unmount();
      root = null;
    }}));
  });
}
