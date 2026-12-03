# Interactive fiction (Twine, Ink, Inform, ChoiceScript, Bitsy, PuzzleScript…) → Web

**Mostly Strategy A. Difficulty ★☆☆☆☆**

| Tool | How to get the web version |
|---|---|
| **Twine 2** | *Build → Publish to File* → save as `web-build/index.html` |
| **Twee** (`.twee` / `.tw`) | `npx tweego -o web-build/index.html src/` (or Tweego binary) |
| **Ink** (`.ink`) | Inky: *File → Export for web*. CLI: compile with `inklecate`, play with [inkjs](https://github.com/y-lohse/inkjs) |
| **Inform 7** | *Release* with `Release along with an interpreter.` in the source → web page with Parchment |
| **Z-machine / Glulx files** (`.z5`, `.z8`, `.ulx`, `.gblorb`) | Self-host [Parchment](https://github.com/curiousdannii/parchment) and point it at the story file |
| **ChoiceScript** | Already web: publish the `web/` folder (`web/mygame/scenes/*.txt`) or run `compile.html` to get one HTML file |
| **Bitsy** | *Download* → the HTML file is the game → rename to `index.html` |
| **PuzzleScript** | *Export* → standalone HTML |

## Gotchas
- Put images/sounds next to `index.html` and link them with relative paths.
- Saves use the browser's storage already; check that "restore" works after a reload.
- Make the text readable on phones: `pba wrap web-build` adds the mobile viewport.
