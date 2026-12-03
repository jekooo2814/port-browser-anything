# Godot Engine → Web

**Strategy A (built-in export). Difficulty ★☆☆☆☆**

## Steps
1. Open the project in the **same Godot version** it was made with (`project.godot` → `config/features`).
2. *Editor → Manage Export Templates → Download and Install* (one time).
3. *Project → Export → Add… → Web* (Godot 3: **HTML5**).
4. Godot 4.3+: **untick "Thread Support"** unless the game needs threads. Single-threaded builds run on any host without special headers.
5. Export to `web-build/index.html`.

Headless (the agent can do it):
```sh
godot --headless --export-release "Web" web-build/index.html
```
The preset named "Web" must exist in `export_presets.cfg` (create it once in the editor, or write it).

## Gotchas
- **C# projects**: Godot 4 web export with C# is not supported in older 4.x releases; check the docs for your exact version. Godot 3 Mono can't export to web. Otherwise port scripts to GDScript (agent can do this file by file).
- Threads enabled → `pba wrap web-build` or use itch.io's SharedArrayBuffer option.
- Use `user://` for saves (it maps to IndexedDB automatically).
- GDExtension / native plugins need a web build of the plugin, or must be removed.
- Godot 4 Web uses WebGL 2 (Compatibility renderer). Switch the renderer to **Compatibility** if Forward+/Mobile features look wrong.
