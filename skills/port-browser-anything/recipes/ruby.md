# Ruby (DragonRuby, Gosu, DXRuby, scripts) → Web

**Difficulty ★–★★★**

## DragonRuby Game Toolkit (Strategy A, ★)
1. Set `gameid`, `version` and `title` in `mygame/metadata/game_metadata.txt`.
2. Run `./dragonruby-publish --only-package mygame` (Windows: `dragonruby-publish.exe --only-package mygame`).
3. Unzip `builds/*-html5.zip` into `web-build/`.

## DXRuby (Strategy B, ★★)
[DXOpal](https://yhara.github.io/dxopal/) is a DXRuby-compatible engine that runs in the browser (Ruby compiled to JS with Opal).
Copy the game into a DXOpal template, replace `require 'dxruby'` with DXOpal's setup and preload images/sounds with `Image.register` / `Sound.register`.

## Gosu / Ruby2D / other Ruby games (Strategy D, ★★★)
They need native libraries, so they can't run in a browser as they are. Best options:
- Port to **DragonRuby** (closest API style: one `tick` method, similar drawing calls) and export as above.
- Or rewrite in JS (Phaser / plain Canvas) reusing all the assets.

## Ruby scripts / text tools (Strategy B, ★★)
[ruby.wasm](https://github.com/ruby/ruby.wasm) runs CRuby in the browser: add `<script src="https://cdn.jsdelivr.net/npm/@ruby/3.4-wasm-wasi@latest/dist/browser.script.iife.js"></script>`
and put code in `<script type="text/ruby">`. Replace `gets`/`puts` with HTML inputs/outputs (or a terminal widget such as xterm.js).
