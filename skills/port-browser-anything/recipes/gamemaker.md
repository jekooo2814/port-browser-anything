# GameMaker → Web

**Strategy A. Difficulty ★★☆☆☆**

- Targets: **GX.games** (WebAssembly, free tier) or **HTML5** (JavaScript runner; licence-dependent). Check which targets the user's GameMaker licence includes.
- *Target selector (top right) → HTML5 or GX.games → Create Executable* → choose a folder / zip; copy the result into `web-build/`.
- HTML5 runner differences: some functions are unsupported (file system, some shaders, `game_end`). Test every room.
- Use `ini_open` / `buffer_save` for saves — they map to localStorage.
- Older GameMaker 8 / Studio 1 (`.gmx`): import into a recent GameMaker first.
