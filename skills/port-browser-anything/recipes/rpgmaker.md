# RPG Maker → Web

## MV / MZ — Strategy A, ★☆☆☆☆
The games are already HTML5. *File → Deployment → Web browsers / Mobile* → output into `web-build/` (index.html at root).
Fix: file names are case-sensitive on the web (`pba check` finds mismatches). Plugins using `require('fs')` (Node/NW.js only) must be replaced or guarded with `Utils.isNwjs()`.

## 2000 / 2003 — Strategy C, ★★☆☆☆
Use **EasyRPG Player** web build (WebAssembly). Put the game files in its `games/default` folder layout (see EasyRPG docs), ship its `index.html`. Convert MIDI music only if needed (EasyRPG plays it).

## XP / VX / VX Ace — Strategy C, ★★★☆☆
Ruby-based RGSS. Look for an mkxp-based web player (community projects such as mkxp-web); results vary by scripts used. Otherwise remake in MZ / Godot reusing assets (Strategy D).
