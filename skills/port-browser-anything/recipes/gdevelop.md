# GDevelop → Web

**Strategy A (built-in export). Difficulty ★☆☆☆☆**

GDevelop games are already HTML5. You only need the export.

## Steps
1. Open the project (`*.json` with `"gdVersion"`) in GDevelop 5.
2. *File → Export (Share)* → **Build manually** (or *Export to a folder*) → **HTML5 (external websites)**.
3. Pick `web-build/` as the output folder.

One-click alternative: *Publish on gd.games* (free hosting by GDevelop). Ask the user which one they prefer.

## Gotchas
- Extensions with JavaScript code work. Native-only features (Steamworks, desktop file system) are skipped on the web.
- Saves: use the *Storage* actions; they map to `localStorage` automatically.
- Large games: compress sprites (WebP) and audio (OGG/AAC). Enable *Preload resources* only for what the first scene needs.
