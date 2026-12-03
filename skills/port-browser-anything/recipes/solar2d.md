# Solar2D (Corona SDK) → Web

**Strategy A (built-in export, beta). Difficulty ★★☆☆☆**

## Steps
1. Open the project (`main.lua` + `build.settings`) in the Solar2D Simulator (latest daily build: the HTML5 target gets fixes there).
2. *File → Build → HTML5*. Output folder: `web-build/`.
3. Use the generated `index.html`; `pba serve web-build` to test (opening the file directly does not work).

## Gotchas
- HTML5 is a beta target: test every scene. Native plugins and `native.*` features (web views, text fields on some versions) may be missing.
- `system.DocumentsDirectory` maps to browser storage; test that saves survive a reload.
- If something is impossible on the HTML5 target, a fallback is LÖVE + love.js (similar Lua API, see `love2d.md`) or Defold.
