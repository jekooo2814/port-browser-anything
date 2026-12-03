/*
 * port-browser-anything · coi-serviceworker.js (MIT)
 *
 * Many web exports (Godot 4 with threads, Emscripten pthreads, some Unity builds)
 * need SharedArrayBuffer, which browsers only enable when the page is
 * "cross-origin isolated" (COOP + COEP headers). Static hosts such as GitHub Pages
 * cannot send custom headers, so this service worker adds them to every response.
 *
 * Usage: put this file next to index.html and add, as the FIRST script in <head>:
 *   <script src="coi-serviceworker.js"></script>
 * The page reloads once on the first visit; after that it is isolated.
 */
if (typeof window === "undefined") {
  // ---- Service worker side ----
  self.addEventListener("install", () => self.skipWaiting());
  self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

  self.addEventListener("fetch", (event) => {
    const request = event.request;
    if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;

    event.respondWith(
      fetch(request).then((response) => {
        if (response.status === 0) return response; // opaque response, leave untouched
        const headers = new Headers(response.headers);
        headers.set("Cross-Origin-Embedder-Policy", "require-corp");
        headers.set("Cross-Origin-Opener-Policy", "same-origin");
        headers.set("Cross-Origin-Resource-Policy", "cross-origin");
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      })
    );
  });
} else {
  // ---- Page side ----
  (() => {
    const KEY = "pba-coi-reloaded";
    if (window.crossOriginIsolated) { sessionStorage.removeItem(KEY); return; }
    if (!window.isSecureContext || !("serviceWorker" in navigator)) {
      console.warn("[port-browser-anything] Cross-origin isolation needs HTTPS (or localhost) and service workers.");
      return;
    }
    const reload = () => {
      if (sessionStorage.getItem(KEY)) {
        console.warn("[port-browser-anything] Page is still not cross-origin isolated after reloading. Threads will not work here.");
        return;
      }
      sessionStorage.setItem(KEY, "1");
      window.location.reload();
    };
    navigator.serviceWorker.register(document.currentScript.src).then((registration) => {
      navigator.serviceWorker.addEventListener("controllerchange", reload);
      // Already installed but this load bypassed it (e.g. hard refresh): reload through it.
      if (registration.active && !navigator.serviceWorker.controller) reload();
    }, (err) => console.error("[port-browser-anything] Service worker registration failed:", err));
  })();
}
