# Rust → Web (WebAssembly)

**Strategy B. Difficulty ★★☆☆☆**

`rustup target add wasm32-unknown-unknown`

- **macroquad:** `cargo build --release --target wasm32-unknown-unknown`, copy the `.wasm` and macroquad's `mq_js_bundle.js` + an `index.html` loading them (template in macroquad README).
- **Bevy / winit / wgpu / egui (eframe):** use **trunk** (`cargo install trunk`, add `index.html`, `trunk build --release --public-url ./ --dist web-build`) or `wasm-bindgen --target web`. Enable Bevy's `webgl2` feature (or WebGPU on supporting browsers).
- **ggez / SDL2 crates:** ggez has no web backend → move to macroquad/bevy or compile SDL via Emscripten target `wasm32-unknown-emscripten`.

Gotchas: no `std::thread` (by default), no `std::fs` (embed assets with `include_bytes!` or fetch them), use `web-time`/`instant` instead of `std::time::Instant`, randomness needs `getrandom` with the `js`/`wasm_js` feature. Build with `--release` and run `wasm-opt -Oz` to shrink.
