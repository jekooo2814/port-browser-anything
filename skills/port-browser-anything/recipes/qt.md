# Qt (C++ Widgets / QML) → Web

**Strategy B (Qt for WebAssembly). Difficulty ★★★☆☆**

## Steps
1. With the Qt Maintenance Tool, install **Qt 6.x → WebAssembly (single-threaded)** and the **exact Emscripten version** that Qt release requires (see the table in the [Qt for WebAssembly docs](https://doc.qt.io/qt-6/wasm.html)).
2. Activate emsdk, then build with the wasm kit:
   ```sh
   <Qt>/6.x/wasm_singlethread/bin/qt-cmake -S . -B build-wasm -DCMAKE_BUILD_TYPE=Release
   cmake --build build-wasm
   ```
3. Copy `<app>.html`, `<app>.js`, `<app>.wasm`, `qtloader.js` (+ `qtlogo.svg`) into `web-build/` and rename `<app>.html` to `index.html`.

## Gotchas
- `QProcess`, native dialogs and direct file access don't work. Use `QFileDialog::getOpenFileContent` / `saveFileContent` for user files.
- `QTcpSocket` is limited to WebSockets (`QWebSocket`); HTTP requests must allow CORS.
- Multithreaded Qt needs cross-origin isolation (`pba wrap`). The single-threaded kit avoids it.
- Downloads are big (often 10–30 MB): build with `-Os`, enable compression on the host.
- Qt 5 has an older, more limited wasm port; prefer upgrading to Qt 6.
