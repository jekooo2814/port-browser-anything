# LÖVE (Love2D) → Web

**Strategy B with love.js. Difficulty ★★☆☆☆**

1. Zip the game so `main.lua` is at the zip root and rename it `game.love`.
2. ```sh
   npx love.js game.love web-build -t "My Game" -c
   ```
   `-c` = compatibility mode (no threads → works everywhere without special headers).
3. `pba serve web-build`.

Gotchas: love.js targets LÖVE **11.x** (port 0.10 code first). `love.thread`, `io.popen`, `os.execute` and LuaJIT FFI are not available. Use `love.filesystem` for saves (persisted in IndexedDB). Audio starts after the first click.
