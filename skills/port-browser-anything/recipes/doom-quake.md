# Doom, Quake, Build-engine games (WAD / PAK / GRP) → Web

**Strategy C (open-source engine compiled to WebAssembly). Difficulty ★★☆☆☆**

The original engines are open source and have web ports; the game data (`.wad`, `.pk3`, `.pak`, `.grp`) is what matters.

## Rights first
Free to publish: **Freedoom**, the **Doom shareware** `DOOM1.WAD` (unmodified), the **Quake shareware** `pak0.pak`, and **your own mods/maps**.
Full commercial data (DOOM.WAD, DOOM2.WAD, full Quake, Duke3D): play locally only, or load a file the player already owns.

## Options
| Data | Web engine |
|---|---|
| Doom WAD / PWAD mods | Chocolate Doom compiled to wasm (e.g. [cloudflare/doom-wasm](https://github.com/cloudflare/doom-wasm)), PrBoom+/dsda-doom via Emscripten, or the DOS version in js-dos |
| `.pk3` (GZDoom mods) | No official web GZDoom: try converting to a Boom-compatible WAD, or ship a desktop build |
| Quake `.pak` | WebQuake / QuakeJS / ioquake3-wasm forks; or the DOS version in js-dos |
| Build engine (`.grp`: Duke3D, Blood, Shadow Warrior) | The DOS version in js-dos (see `dos.md`) |

## Steps (Doom example)
1. Build the web engine (follow its README: usually `emconfigure ./configure && emmake make`).
2. Put the engine output and your WAD in `web-build/`, set the WAD in the launcher (`-iwad freedoom1.wad -file mymod.wad`).
3. `pba check web-build`, `pba serve web-build`.

## Gotchas
- Mouse look needs Pointer Lock: the game must be clicked first.
- Save games go to IndexedDB through Emscripten IDBFS; confirm they survive a reload.
