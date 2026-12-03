/*
 * port-browser-anything · touch-controls.js (MIT)
 *
 * Adds on-screen buttons on phones/tablets that press real keyboard keys,
 * so a keyboard-only game becomes playable on mobile without changing its code.
 *
 *   <script src="pba-touch-controls.js" data-keys="ArrowLeft,ArrowRight,ArrowUp,ArrowDown,Space,KeyZ"></script>
 *
 * Arrow keys go into a D-pad on the left; every other key becomes a round button on the right.
 * Key names are KeyboardEvent.code values: https://developer.mozilla.org/docs/Web/API/UI_Events/Keyboard_event_code_values
 */
(() => {
  const script = document.currentScript;
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (!isTouch) return;

  const codes = (script?.dataset.keys || "ArrowLeft,ArrowRight,ArrowUp,ArrowDown,Space,Enter")
    .split(",").map((s) => s.trim()).filter(Boolean);

  const INFO = {
    ArrowLeft: ["ArrowLeft", 37, "◀"], ArrowRight: ["ArrowRight", 39, "▶"],
    ArrowUp: ["ArrowUp", 38, "▲"], ArrowDown: ["ArrowDown", 40, "▼"],
    Space: [" ", 32, "␣"], Enter: ["Enter", 13, "⏎"], Escape: ["Escape", 27, "Esc"],
    ShiftLeft: ["Shift", 16, "⇧"], ControlLeft: ["Control", 17, "Ctrl"], Tab: ["Tab", 9, "Tab"],
  };
  const info = (code) => {
    if (INFO[code]) return INFO[code];
    let m;
    if ((m = /^Key([A-Z])$/.exec(code))) return [m[1].toLowerCase(), m[1].charCodeAt(0), m[1]];
    if ((m = /^Digit([0-9])$/.exec(code))) return [m[1], 48 + +m[1], m[1]];
    return [code, 0, code];
  };

  const target = () => document.querySelector("canvas") || document.body;
  const send = (type, code) => {
    const [key, keyCode] = info(code);
    const ev = new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true });
    Object.defineProperty(ev, "keyCode", { get: () => keyCode });
    Object.defineProperty(ev, "which", { get: () => keyCode });
    target().dispatchEvent(ev);
  };

  const css = document.createElement("style");
  css.textContent = `
    .pba-pad{position:fixed;bottom:18px;z-index:99999;display:grid;gap:8px;touch-action:none;user-select:none;-webkit-user-select:none}
    .pba-left{left:18px;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(3,56px)}
    .pba-right{right:18px;grid-auto-flow:column;grid-template-rows:repeat(2,64px);align-items:end}
    .pba-btn{display:flex;align-items:center;justify-content:center;font:600 18px system-ui,sans-serif;color:#fff;
      background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.35);border-radius:14px;backdrop-filter:blur(4px)}
    .pba-right .pba-btn{width:64px;height:64px;border-radius:50%}
    .pba-btn.on{background:rgba(255,255,255,.45)}`;
  document.head.appendChild(css);

  const left = document.createElement("div"); left.className = "pba-pad pba-left";
  const right = document.createElement("div"); right.className = "pba-pad pba-right";
  const cell = { ArrowUp: "2 / 1", ArrowLeft: "1 / 2", ArrowRight: "3 / 2", ArrowDown: "2 / 3" };

  for (const code of codes) {
    const b = document.createElement("div");
    b.className = "pba-btn"; b.textContent = info(code)[2];
    const down = (e) => { e.preventDefault(); b.classList.add("on"); send("keydown", code); };
    const up = (e) => { e.preventDefault(); if (!b.classList.contains("on")) return; b.classList.remove("on"); send("keyup", code); };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("pointerleave", up);
    if (cell[code]) {
      const [col, row] = cell[code].split(" / ");
      b.style.gridColumn = col; b.style.gridRow = row;
      left.appendChild(b);
    } else right.appendChild(b);
  }
  const mount = () => { if (left.childElementCount) document.body.appendChild(left); if (right.childElementCount) document.body.appendChild(right); };
  document.body ? mount() : addEventListener("DOMContentLoaded", mount);
})();
