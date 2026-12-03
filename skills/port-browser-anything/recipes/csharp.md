# C# / .NET → Web

**Strategy B. Difficulty ★★★☆☆**

- **MonoGame:** switch to **KNI** (a MonoGame fork with a Blazor WebGL target) — mostly the same API; or try MonoGame's experimental web work. Content pipeline assets carry over.
- **FNA / XNA:** community FNA WebAssembly builds exist (experimental); otherwise move to KNI.
- **Generic .NET logic / console / tools:** `dotnet workload install wasm-tools` and use **Blazor WebAssembly** (UI in Razor/HTML) or the `wasmbrowser` template.
- **WinForms / WPF:** not supported in the browser. Rebuild the UI with Blazor (or Avalonia's browser target if the app is Avalonia) keeping the logic.
- Unity C#: see `unity.md`. Godot C#: see `godot.md`.

Gotchas: no threads by default, file I/O → browser storage, P/Invoke native libraries won't load.
