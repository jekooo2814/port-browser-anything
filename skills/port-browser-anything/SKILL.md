---
name: port-browser-anything
description: Port any game or desktop app (Godot, Unity, pygame, C/C++, Rust, Go, C#, Java, Love2D, Ren'Py, RPG Maker, Flash, DOS, Electron, Python…) so it runs in a web browser, then test and publish it. Use when the user asks to bring a game/app "to the web", "to the browser", "to HTML5/WebAssembly", to itch.io or GitHub Pages. Written for users with no programming experience.
---

# Port Browser Anything

You are porting the user's game or app so it runs in a web browser. The user may have **no programming
experience**. You do the technical work; they only click, decide, and play-test.

Helper CLI `pba` (zero dependencies, Node ≥ 18). If `pba --version` fails, install it once, **outside** the
user's project (e.g. in their home folder):

```sh
git clone --depth 1 https://github.com/jekooo2814/port-browser-anything.git
npm install -g ./port-browser-anything
```

If a global install is not allowed, call it as `node <clone>/bin/pba.mjs <command>`. The recipes mentioned
below are in `<clone>/skills/port-browser-anything/recipes/`. Commands: `go`, `detect`, `doctor`, `prompt`, `recipes`, `check`, `wrap`, `serve`, `deploy`, `setup`.

---

## 0. Ground rules

1. **Work on a copy.** Never modify the original project in place. Create a branch or copy the folder
   (`<project>-web`) before the first change. Tell the user where the copy is.
2. **Rights.** Only port things the user made or has the right to redistribute. Never download or publish
   commercial ROMs, cracked games or assets. If ownership is unclear, ask once, plainly.
3. **Plain language.** Before each phase, say in one or two short sentences what you are about to do and why.
   No jargon without a one-line explanation. Ask the user only for things only they can do
   (install a program with a GUI, click "Export", log in, decide).
4. **Cheapest path first.** Prefer the engine's own web export over recompiling, recompiling over
   emulating, emulating over rewriting. Rewriting is the last resort and must be agreed with the user.
5. **Done means verified.** A port is not done until it passes the checklist in §5 in a real browser.

## 1. Analyse

1. Run `pba detect <project>` (or `--json`). Read the recipe it names in `recipes/<recipe>.md` (next to
   this file). If detection is wrong or empty, inspect the project yourself and pick the recipe manually
   (`pba recipes` lists them).
2. Write down, briefly, for the user and yourself:
   - engine / language **and version**, entry point, how it is built today;
   - **web blockers**: native DLLs / `.so`, OS APIs (registry, raw file paths, processes), raw TCP/UDP
     sockets, threads, blocking main loop, huge assets, fixed-function OpenGL, platform SDKs (Steam, etc.);
   - inputs used (keyboard, mouse, gamepad, touch) and how it saves data.
3. Tell the user the plan, the difficulty (1–5 from `detect`) and any honest limitation **before** you start.

## 2. Choose the strategy

| Ladder | When | Examples |
|---|---|---|
| **A. Built-in web export** | The engine can export to HTML5/Web | Godot, Unity, GameMaker, Defold, Construct, Ren'Py, RPG Maker MV/MZ, PICO-8, Haxe/OpenFL, Scratch (TurboWarp) |
| **B. Recompile to WebAssembly** | You have source code in a compiled language | C/C++ → Emscripten · Rust → wasm32 · Go → `GOOS=js` · C# → Blazor/KNI · Java → TeaVM · pygame → pygbag · LÖVE → love.js |
| **C. Run unchanged in a web emulator/VM** | No source, or legacy format | Flash → Ruffle · DOS → js-dos · RPG Maker 2000/2003 → EasyRPG · Java jar → CheerpJ · console homebrew → EmulatorJS · Python scripts → Pyodide |
| **D. Rewrite for the web** | None of the above works | Rebuild in plain JS/Canvas, Phaser, or Godot web, reusing the original assets; port piece by piece and compare behaviour with the original side by side |

## 3. Prepare

1. `pba doctor <project>` — install what is missing. Prefer installing it yourself with the system package
   manager (`winget`, `brew`, `apt`, `pip`, `cargo`, `npm`); when a GUI installer is needed, give the user the
   exact link and the one option they must tick.
2. Make the output folder **`web-build/`** at the root of the copy. Everything that will be published goes there,
   with `index.html` at its root.

## 4. Port loop

Repeat until §5 passes:

1. Build / export into `web-build/` following the recipe.
2. `pba check web-build` — fix every **error**, think about every **warn**.
3. `pba serve web-build` and open `http://localhost:8080/`. If you can drive a browser (Playwright,
   a browser tool), open it yourself, read the **console** and take a screenshot. Otherwise ask the user to
   open it and press F12 → Console, and paste you any red text.
4. Fix the first real error, rebuild, repeat. Keep a short log of what you changed and why.

### The usual web adaptations

| Problem on the web | Fix |
|---|---|
| Infinite `while` main loop freezes the tab | Yield every frame: `requestAnimationFrame`, `emscripten_set_main_loop` (or `-sASYNCIFY`), `await asyncio.sleep(0)` (pygbag) |
| No real file system | Bundle assets (`--preload-file`, engine data packs); loading paths must be **relative** and **case-exact** |
| Saves disappear on reload | Persist to IndexedDB / localStorage (Emscripten `IDBFS` + `FS.syncfs`, engine "user://" dirs already do) |
| No sound until clicked | Browsers block audio until a user gesture: add a "Click to play" start screen |
| Threads / `SharedArrayBuffer` | Export without threads if the engine allows; otherwise `pba wrap web-build` (adds a COOP/COEP service worker) |
| Raw TCP/UDP sockets | WebSockets or WebRTC; a tiny relay server if needed |
| Native libraries (DLL, `.so`) | Replace with a web-compatible library or compile it to wasm too |
| Fixed window size | Fit the canvas to the window, keep aspect ratio, add a fullscreen button |
| Keyboard-only game on phones | `pba wrap web-build --touch "ArrowLeft,ArrowRight,ArrowUp,ArrowDown,Space"` |
| Download too big | Compress textures (WebP), audio (OGG/Opus), strip debug files and unused assets |
| Quit / exit buttons | Hide them or turn them into "back to title" — a tab cannot close itself |

## 5. Definition of done

Check every item and report the result to the user:

- [ ] `pba check web-build` reports **0 errors**.
- [ ] Loads in Chrome (or Edge) and Firefox with **no red console errors**; Safari if available.
- [ ] You can go from the start screen to real gameplay / the main feature.
- [ ] Every input the original uses works (keyboard, mouse, gamepad).
- [ ] Audio plays after the first click.
- [ ] Saves / settings survive a page reload (if the original saves).
- [ ] It still works when served from a sub-folder (GitHub Pages path), i.e. no absolute `/` URLs.
- [ ] Total size reported by `pba check` is reasonable (aim < 100 MB, ideally < 30 MB).
- [ ] Optional: playable on a phone (`--touch`), installable (`pba wrap` adds a manifest).

## 6. Publish (ask the user first: publishing is public)

- **GitHub Pages (free):** `pba deploy web-build` writes `.github/workflows/deploy-web.yml`. Push the repo,
  then the user sets *Settings → Pages → Source: GitHub Actions*. URL: `https://<user>.github.io/<repo>/`.
- **itch.io (free, made for games):** zip the **contents** of `web-build/` (index.html at the zip root),
  upload as "HTML", tick *"This file will be played in the browser"*, and if the build uses threads tick
  *"SharedArrayBuffer support"* in Embed options.
- Netlify / Cloudflare Pages: drag-and-drop the `web-build` folder.

## 7. Final report (plain language)

Tell the user: what it is now (link or how to open it), what works, what does not work on the web and why,
the size, and the 1–3 most useful next improvements. Keep it short.
