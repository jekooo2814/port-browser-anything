# Cocos Creator / Cocos2d → Web

**Strategy A (built-in export). Difficulty ★★☆☆☆**

## Cocos Creator (2.x / 3.x)
1. Open the project in the **same Cocos Creator version** (`package.json` → `creator.version`).
2. *Project → Build* → Platform **Web Mobile** (works on desktop too) or **Web Desktop**.
3. Build path: default `build/`. Copy `build/web-mobile/` into `web-build/`.

Command line (agent): `CocosCreator --project . --build "platform=web-mobile;debug=false"`.

## Cocos2d-x (C++ / Lua / JS)
- **Cocos2d-x JS / cocos2d-html5:** the JS code already runs in a browser: serve the project folder (`index.html` + `src/` + `res/`).
- **C++ / Lua:** there is no maintained web target. Options, in order: migrate the scenes and logic to Cocos Creator (same concepts, assets reusable) → port to another engine with web export (Strategy D) → try Emscripten with a community fork (expect hard work). Tell the user the cost honestly.

## Gotchas
- Native plugins / SDKs (ads, IAP, analytics) must be disabled for the web build.
- Use `sys.localStorage` for saves.
