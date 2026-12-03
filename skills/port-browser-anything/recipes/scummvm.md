# Classic point-and-click adventures (SCUMM, Sierra AGI/SCI, …) → Web

**Strategy C (emulator/VM). Difficulty ★★☆☆☆**

Game data files like `*.LA0`, `*.000`, `RESOURCE.MAP`, `VOL.0`, `LOGDIR` belong to engines that [ScummVM](https://www.scummvm.org) re-implements.

## Rights first
Only publish games the user owns **and may redistribute**. Freeware releases are fine, e.g. *Beneath a Steel Sky*, *Flight of the Amazon Queen*,
*Lure of the Temptress*, *Drascula*, *Soltys* (see scummvm.org/games). Commercial games: tell the user they can play them locally, not publish them.

## Options
1. **ScummVM's WebAssembly port** (Emscripten backend in the ScummVM source, `dists/emscripten/`): build it once with emsdk
   (`./dists/emscripten/build.sh`), put the game data in the `games/` folder it serves, and publish the output as `web-build/`.
2. **The DOS version + js-dos** (see `dos.md`): works for any adventure that had a DOS release.
3. **The author's own engine re-implementation** if it exists (e.g. AGS games → `ags.md`).

## Gotchas
- Data file names are case-sensitive on web hosts; keep the names ScummVM expects.
- Audio: MIDI music needs a soundfont or AdLib emulation; test the sound.
- Saves are stored in the browser (IndexedDB).
