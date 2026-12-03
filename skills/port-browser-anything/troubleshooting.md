# Troubleshooting web ports

Match what you see (browser console, F12 → Console) to a row, apply the fix, rebuild, run `pba check web-build` again.

## Loading

| Symptom / console message | Cause | Fix |
|---|---|---|
| Black or white screen, nothing in the console | Opened `index.html` by double-click (`file://`) | Always test through a server: `pba serve web-build` |
| `404` for `.wasm`, `.pck`, `.data`, `.js` | File missing, wrong capitals, or absolute path `/…` | `pba check web-build`; use relative paths; copy all export files |
| Works locally, 404s on GitHub Pages | Absolute paths (`/assets/…`) or wrong base path | Relative paths; Vite `base: "./"`; Flutter `--base-href /<repo>/` |
| `Incorrect response MIME type. Expected 'application/wasm'` | Server sends `.wasm` with the wrong type | Use `pba serve`; on other hosts configure `application/wasm` (GitHub Pages/Netlify/itch.io already do) |
| `Unable to parse Build/*.framework.js.br` / `Content-Encoding` errors (Unity) | Host does not send `Content-Encoding: br/gzip` | Unity: Publishing Settings → *Decompression Fallback* or *Compression: Disabled* |
| `SharedArrayBuffer is not defined` / `crossOriginIsolated is false` | Build uses threads; host lacks COOP/COEP headers | `pba wrap web-build` (service worker), export without threads, or tick *SharedArrayBuffer support* on itch.io |
| Page reloads once on first visit | `coi-serviceworker.js` installing itself | Normal, only the first time |
| `Failed to fetch` / `CORS policy` | Loading from another domain or `file://` | Put the file in the build and load it with a relative path |
| `Mixed Content: … was loaded over HTTPS, but requested an insecure resource` | `http://` URL on an https page | Use `https://` or bundle the file |
| `out of memory` / `Cannot enlarge memory arrays` | WASM heap too small | Emscripten: `-sALLOW_MEMORY_GROWTH=1` (or bigger `-sINITIAL_MEMORY`); Unity: lower texture sizes, Memory Growth settings |
| `RangeError: Maximum call stack size exceeded` (wasm) | Deep recursion / small stack | Emscripten `-sSTACK_SIZE=5MB` |
| `Uncaught (in promise) … unreachable` / `RuntimeError: unreachable` | A native crash (abort, failed assert) | Build in debug with `-sASSERTIONS=2 -g`, read the first error above it |
| Loads forever on phones | Download too big, or WebGL 2 / memory limits | Compress assets; aim < 30 MB; test on a real phone |
| `WebGL: CONTEXT_LOST_WEBGL` | GPU memory exhausted or tab in background | Smaller textures; handle context restore; avoid huge render targets |
| `WebGPU is not supported` | Browser/OS without WebGPU | Keep a WebGL 2 fallback (Unity: WebGL2 in the API list) |

## Running

| Symptom | Cause | Fix |
|---|---|---|
| The tab freezes ("Page unresponsive") | Infinite `while` main loop | Yield each frame: `emscripten_set_main_loop`, `-sASYNCIFY`, `await asyncio.sleep(0)` (pygbag), `requestAnimationFrame` |
| No sound | Browsers block audio before a click/tap | `pba wrap web-build` (audio unlock) or a "Click to play" start screen |
| Sound crackles | Small audio buffers / main-thread hitches | Godot 4.3+: Sample playback; Emscripten SDL: bigger buffer (2048–4096 samples) |
| Keys scroll the page / Space jumps down | Page receives the keys | `event.preventDefault()` for game keys; canvas `tabindex="0"` and focus it |
| Keyboard does nothing until clicking | Canvas not focused (iframes on itch.io) | Focus the canvas on load and on click |
| Mouse look doesn't work | Needs Pointer Lock (user gesture) | Call `canvas.requestPointerLock()` from a click handler |
| Gamepad not detected | Gamepads appear only after a button press | Show "press any button"; listen to `gamepadconnected` |
| Saves lost on reload | Writing to memory-only file system | Emscripten: IDBFS + `FS.syncfs(false, …)` after saving; Unity: `PlayerPrefs.Save()`; engines' `user://` dirs already persist |
| Saves lost on itch.io after an update | Different iframe origin per upload | Keep the same project page; tell players; or offer export/import of save files |
| Text looks blurry | Canvas scaled by CSS without matching resolution | Set canvas size × `devicePixelRatio`; pixel art: `image-rendering: pixelated` |
| Wrong aspect ratio / cut off on phones | Fixed window size | Fit canvas to the window and keep aspect ratio; `pba wrap` adds the viewport |
| Fullscreen doesn't work on iPhone | iOS Safari has no Fullscreen API for pages | "Add to Home Screen" (manifest from `pba wrap`) |
| Can't quit / Exit button does nothing | Tabs can't close themselves | Hide it or turn it into "back to title" |
| Network multiplayer fails | Raw TCP/UDP not available | WebSockets / WebRTC; a relay server |
| `localStorage` errors in private mode / iframe | Storage blocked (Safari, third-party iframes) | Wrap storage calls in try/catch and keep playing without saves |

## Publishing

| Symptom | Fix |
|---|---|
| itch.io: "too many files" | Fewer than 1000 files: pack assets (engine data packs, a zip loaded at runtime) |
| itch.io: "index.html not found" | Zip the **contents** of `web-build/`, not the folder: `pba zip web-build` |
| itch.io: game too small/big in the page | Set *Viewport dimensions* in the embed options; enable the fullscreen button |
| GitHub: "file exceeds 100 MB" | Split/compress, use Git LFS (not served by Pages), or host the big file elsewhere |
| GitHub Pages shows README instead of the game | Pages source must be *GitHub Actions* (`pba deploy`) or point to the folder with `index.html` |
| Old version still shows | Hard refresh (Ctrl+Shift+R); service workers may cache: bump file names or update `sw.js` |
