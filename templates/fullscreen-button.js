/*
 * port-browser-anything · fullscreen-button.js (MIT)
 *
 * Adds a small "⛶" button in a corner that puts the game in fullscreen (and back).
 * Hidden while in fullscreen on desktop; press Esc to leave. On iPhone (no Fullscreen API for pages)
 * the button is not shown: "Add to Home Screen" gives a fullscreen app instead (pba wrap adds the manifest).
 *   <script src="pba-fullscreen-button.js" data-corner="top-right"></script>
 */
(() => {
  const script = document.currentScript;
  const root = document.documentElement;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!request) return;
  const corner = (script?.dataset.corner || "top-right").split("-");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "⛶";
  btn.title = "Fullscreen";
  btn.setAttribute("aria-label", "Toggle fullscreen");
  Object.assign(btn.style, {
    position: "fixed", [corner[0]]: "10px", [corner[1]]: "10px", zIndex: 2147483647,
    width: "40px", height: "40px", borderRadius: "10px", border: "1px solid rgba(255,255,255,.4)",
    background: "rgba(0,0,0,.45)", color: "#fff", font: "20px/1 system-ui, sans-serif", cursor: "pointer", opacity: ".7",
  });
  const isFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else request.call(root, { navigationUI: "hide" })?.catch?.(() => {});
    btn.blur();
  });
  const sync = () => { btn.style.display = isFull() && !("ontouchstart" in window) ? "none" : "block"; };
  document.addEventListener("fullscreenchange", sync);
  document.addEventListener("webkitfullscreenchange", sync);
  const add = () => document.body.appendChild(btn);
  document.body ? add() : addEventListener("DOMContentLoaded", add);
})();
