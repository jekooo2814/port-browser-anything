# GB Studio → Web

**Strategy A (built-in export). Difficulty ★☆☆☆☆**

## Steps
1. Open the `.gbsproj` in GB Studio (3 or 4).
2. *Game → Export As → Export Web* (older versions: *Build → Export Web*).
3. Copy `build/web/` into `web-build/`.

## Gotchas
- The web export ships a Game Boy emulator with on-screen buttons for phones: no `pba wrap --touch` needed.
- Battery saves are stored in the browser (IndexedDB/localStorage).
- To keep the pixels sharp, do not resize the canvas with CSS smoothing; use `image-rendering: pixelated` if you customise the page.
