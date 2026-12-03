# Zig, Odin, Nim, D → Web

**Strategy B (compile to WebAssembly). Difficulty ★★★☆☆**

All four can reach the browser through **Emscripten** (best when the game uses raylib, SDL or sokol) or a pure `wasm32` target.

| Language | Typical route |
|---|---|
| **Zig** | `zig build -Dtarget=wasm32-emscripten -Doptimize=ReleaseSmall` with an emsdk-aware `build.zig` (raylib-zig and sokol-zig ship web examples) |
| **Odin** | `odin build . -target:js_wasm32` + Odin's `vendor:wasm/js/odin.js` loader; raylib games: Emscripten template (`odin build . -target:freestanding_wasm32` + `emcc` link) |
| **Nim** | `nim c -d:emscripten -d:release` with a `config.nims` setting `cc = clang`, `clang.exe = "emcc"`, `--os:linux --cpu:wasm32`; naylib (raylib) has a web guide |
| **D** | LDC: `ldc2 -mtriple=wasm32-unknown-unknown-wasm -betterC` (only `-betterC`: no GC runtime), or `ldc2 -mtriple=wasm32-unknown-emscripten` + emcc |

Then follow the same rules as `c-cpp.md`: a main loop that yields (`emscripten_set_main_loop`), `--preload-file` for assets,
`-sALLOW_MEMORY_GROWTH`, and an `index.html` shell.

## Gotchas
- Pin the language/compiler version; web targets change between releases. Search the library's own "web" example first and copy its build setup.
- No threads unless you add cross-origin isolation (`pba wrap`) and compile with pthreads.
