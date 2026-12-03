# Flutter / Flame (Dart) → Web

**Strategy A (built-in target). Difficulty ★★☆☆☆**

## Steps
```sh
flutter config --enable-web
flutter build web --release --base-href /<repo-name>/     # for GitHub Pages; use "/" elsewhere
# or WebAssembly (faster, modern browsers): flutter build web --wasm --release
```
Copy `build/web/` into `web-build/`.

## Gotchas
- `dart:io` (files, sockets, `Platform`) doesn't exist on the web: use `shared_preferences` / `hive` for saves, `http`/WebSockets for network, `kIsWeb` checks.
- Every plugin must list **web** support on pub.dev. Replace the ones that don't.
- `--base-href` must match the URL sub-folder, or the page loads blank (check the console for 404s).
- Flame games: audio needs a first tap (browser rule). Add a "Tap to start" overlay.
