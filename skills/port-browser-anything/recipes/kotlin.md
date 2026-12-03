# Kotlin (KorGE, Compose Multiplatform, Android) → Web

**Strategy B. Difficulty ★★★☆☆**

## KorGE
```sh
./gradlew jsBrowserDistribution          # or wasmJsBrowserDistribution on recent KorGE
```
Copy `build/dist/js/productionExecutable/` (or `.../wasmJs/...`) into `web-build/`.

## Compose Multiplatform
1. Add a `wasmJs { browser() }` target in `build.gradle.kts` (the [Kotlin Multiplatform wizard](https://kmp.jetbrains.com) shows the exact setup).
2. `./gradlew wasmJsBrowserDistribution` → copy `build/dist/wasmJs/productionExecutable/` into `web-build/`.

## Android-only apps / games
The Android SDK does not exist in the browser. Move shared logic into a multiplatform module and rebuild the UI with Compose Multiplatform (Strategy D). libGDX games: see `java.md`.

## Gotchas
- JVM-only libraries (java.io.File, threads, reflection-heavy libs) don't work on JS/Wasm targets.
- Wasm GC needs a modern browser (Chrome/Edge 119+, Firefox 120+, Safari 18.2+).
