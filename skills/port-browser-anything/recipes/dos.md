# MS-DOS program → Web

**Strategy C with js-dos (DOSBox in WebAssembly). Difficulty ★★☆☆☆**

1. Make a `.jsdos` bundle: a zip with the game files plus `.jsdos/dosbox.conf` whose `[autoexec]` runs the game (e.g. `GAME.EXE`). The js-dos website's studio can create it interactively.
2. `web-build/index.html` loads js-dos (self-host its JS/CSS/wasm files) and starts it:
   ```html
   <div id="dos" style="width:100%;height:100vh"></div>
   <script src="js-dos/js-dos.js"></script>
   <link rel="stylesheet" href="js-dos/js-dos.css">
   <script>Dos(document.getElementById("dos"), { url: "game.jsdos" });</script>
   ```
3. Tune `cycles` in dosbox.conf if too fast/slow. Saves persist in the browser.
Only distribute DOS software the user owns the rights to (own games, freeware, shareware that allows it).
