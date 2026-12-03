# Windows .exe without source code → Web

**Difficulty ★★★★★. Be honest with the user.**

There is no reliable way to run arbitrary modern Windows programs in a browser. Options:

1. **Find the source or engine.** Many "exe" games are actually Unity, Godot, GameMaker, RPG Maker, Ren'Py, Construct, Flash projector or DOS games — look for `*_Data/`, `.pck`, `data.win`, `www/`, `renpy/`, `.swf` inside, and run `pba detect` again on that folder.
2. **Old Win32 (95/98/XP-era, simple):** **Boxedwine** runs some Win32 programs in the browser; or a full emulated Windows 9x in **v86** (slow, heavy, licensing of Windows is the user's responsibility).
3. **Rewrite (Strategy D):** rebuild the game for the web reusing assets the user owns. The agent can play the original, describe its behaviour and recreate it in a web engine screen by screen.
