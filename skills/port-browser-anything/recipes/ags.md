# Adventure Game Studio (AGS) → Web

**Strategy A (built-in export, 3.6+). Difficulty ★★☆☆☆**

## Steps
1. Use **AGS 3.6 or newer** and tick the *Web build component* when installing (rerun the installer to add it).
2. Open `Game.agf`, *General Settings → Compiler → Build target platforms* → tick **Web**.
3. *Build → Build EXE*. The web version is created in `Compiled/Web/`.
4. Copy `Compiled/Web/` into `web-build/`.

Old games you have the rights to but no project for (only the `.exe` / `.ags` data): use the AGS web player
from the same version, or the community launcher [agsjs](https://github.com/ericoporto/agsjs), and load the game data file.

## Gotchas
- Big games load slowly: the whole data file is downloaded first. Compress audio (OGG) and avoid huge sprite files.
- Saves go to browser storage; test that save/restore still works after a reload.
- Plugins (`.dll`) only work if they have a web/built-in version. Remove or replace the rest.
- Phones: anything beyond left-click (right-click, keyboard shortcuts) needs an on-screen alternative.
