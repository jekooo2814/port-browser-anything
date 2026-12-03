# Haxe (OpenFL, HaxeFlixel, Heaps, Kha) → Web

**Strategy A. Difficulty ★★☆☆☆**

- OpenFL / HaxeFlixel: `lime build html5 -release` → `export/html5/bin/` → copy to `web-build/`.
- Heaps: compile with the JS target (`-lib heaps -js web-build/game.js -main Main`); Heaps uses WebGL automatically. Add an `index.html` with `<canvas id="webgl"></canvas>` that loads `game.js`.
- Kha: `node Kha/make html5`.
Remove `sys.*` file calls (use `SharedObject` / localStorage for saves).
