# Go → Web

**Strategy B. Difficulty ★★☆☆☆**

Ebitengine supports the browser directly:
```sh
GOOS=js GOARCH=wasm go build -o web-build/game.wasm .
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" web-build/   # Go < 1.24: misc/wasm/wasm_exec.js
```
On Windows PowerShell: `$env:GOOS="js"; $env:GOARCH="wasm"; go build -o web-build/game.wasm .`
Add an `index.html` that loads `wasm_exec.js` and runs `game.wasm` (snippet in the Ebitengine docs "WebAssembly"). For smaller files consider TinyGo.
Other GUI libraries (Fyne has a web target; raylib-go no) — check each. Files: embed with `//go:embed`.
