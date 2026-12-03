# Construct 2 / 3 → Web

**Strategy A (built-in export). Difficulty ★☆☆☆☆**

## Steps
1. Open the project (`.c3p` file or `.c3proj` folder) in the [Construct 3 editor](https://editor.construct.net) (runs in the browser). Construct 2 (`.capx`): open it in Construct 2 on Windows, or import it into Construct 3.
2. *Menu → Project → Export* → **Web (HTML5)**. Leave *minify* on. Construct 2: *File → Export project → HTML5 website*.
3. Unzip/copy the result into `web-build/`. `index.html` must be at its root.

## Gotchas
- The free edition of Construct 3 limits project size; a paid license may be needed to export big projects. Tell the user before they hit it.
- Third-party addons/plugins must also exist for the HTML5 runtime. Construct 2 plugins do not always work in Construct 3.
- Saves use *Local Storage* objects: they already persist in the browser.
- Construct adds an offline service worker (`sw.js`). If the game uses threads (rare), `pba wrap` adds a second one: keep `coi-serviceworker.js` first in `<head>`.
