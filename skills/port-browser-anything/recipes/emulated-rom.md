# Console ROM / homebrew → Web

**Strategy C with EmulatorJS. Difficulty ★☆☆☆☆**

⚠️ Only homebrew or ROMs the user created / has the right to distribute. Never publish commercial game ROMs.

1. Self-host **EmulatorJS** (download its `data/` folder into `web-build/data/`).
2. `web-build/index.html`:
   ```html
   <div style="width:100%;height:100vh"><div id="game"></div></div>
   <script>
     EJS_player = "#game";
     EJS_core = "nes";          // nes, snes, gb, gba, segaMD, n64, psx, nds…
     EJS_gameUrl = "game.nes";
     EJS_pathtodata = "data/";
   </script>
   <script src="data/loader.js"></script>
   ```
3. If you **wrote** the homebrew (e.g. NES assembly, GB Studio): GB Studio exports to web directly; that's even simpler.
