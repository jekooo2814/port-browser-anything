# Java → Web

**Difficulty ★★★☆☆**

- **libGDX:** use the **TeaVM backend** (gdx-teavm) — compiles to JS/wasm and supports most of the API; or the classic **GWT** html module (needs Java source compatible with GWT, no reflection without config).
- **Swing / AWT / JavaFX / any `.jar`:** **CheerpJ** runs the unmodified jar in the browser (Strategy C). Check CheerpJ's licence terms for your use case.
- **Minecraft-style or heavy apps:** expect performance limits; test early.
