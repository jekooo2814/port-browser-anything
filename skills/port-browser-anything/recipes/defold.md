# Defold → Web

**Strategy A. Difficulty ★☆☆☆☆**

*Project → Bundle… → HTML5 Application* → output into `web-build/`.
Headless: `java -jar bob.jar --platform js-web --archive --bundle-output web-build resolve build bundle`.
Native extensions must declare web support. Saves via `sys.save` work (IndexedDB).
