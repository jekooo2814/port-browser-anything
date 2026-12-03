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
- **C# projects**: official Godot 4.x releases (up to 4.5 at least) **cannot export C# to the web**; support is being developed (PR #106125). Check the release notes of the user's version. Options: port the scripts to GDScript (the agent can do it file by file, same node names and signals), or wait for official support. Godot 3 Mono can't export to web either.
- Threads enabled → `pba wrap web-build` or use itch.io's SharedArrayBuffer option.
- Use `user://` for saves (it maps to IndexedDB automatically).
- GDExtension / native plugins need a web build of the plugin, or must be removed.
- Godot 4 Web uses WebGL 2 (Compatibility renderer). Switch the renderer to **Compatibility** if Forward+/Mobile features look wrong.
- Godot 3 projects: export with the **HTML5** preset; GLES2 is the safest renderer for old phones.
- Audio crackles or lags on the web: Godot 4.3+ uses *Sample* playback on the web by default; keep it unless the game needs audio effects (then use *Stream* and raise the output latency).
- Size: enable the *Optimize* export options, and consider a custom export template with unused modules disabled (`scons platform=web target=template_release disable_3d=yes`).
