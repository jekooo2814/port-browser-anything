/*
 * port-browser-anything · audio-unlock.js (MIT)
 *
 * Browsers start every AudioContext "suspended" until the player clicks, taps or presses a key.
 * Many ported games create their AudioContext at load time and then stay silent forever.
 * This script remembers every AudioContext the page creates and resumes them all on the first
 * user gesture. Load it BEFORE the game's scripts:  <script src="pba-audio-unlock.js"></script>
 */
(() => {
  const Native = window.AudioContext || window.webkitAudioContext;
  if (!Native || Native.__pbaPatched) return;
  const contexts = new Set();
  class Tracked extends Native {
    constructor(...args) {
      super(...args);
      contexts.add(this);
      if (unlocked) this.resume?.().catch(() => {});
    }
  }
  Tracked.__pbaPatched = true;
  window.AudioContext = Tracked;
  if (window.webkitAudioContext) window.webkitAudioContext = Tracked;

  let unlocked = false;
  const events = ["pointerdown", "touchend", "keydown", "mousedown"];
  const unlock = () => {
    unlocked = true;
    for (const ctx of contexts) if (ctx.state !== "running" && ctx.state !== "closed") ctx.resume().catch(() => {});
    // Some engines also use <audio> elements that were blocked: retry the ones that wanted to play.
    for (const el of document.querySelectorAll("audio[autoplay], video[autoplay]")) el.play?.().catch(() => {});
    if ([...contexts].every((c) => c.state === "running" || c.state === "closed")) events.forEach((e) => window.removeEventListener(e, unlock, true));
  };
  events.forEach((e) => window.addEventListener(e, unlock, true));
})();
