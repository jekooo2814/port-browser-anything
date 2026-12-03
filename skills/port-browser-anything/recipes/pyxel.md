# Pyxel (Python retro engine) → Web

**Strategy A (built-in). Difficulty ★☆☆☆☆**

## Steps
```sh
pip install -U pyxel
pyxel package . main.py           # → <folder>.pyxapp (main.py = the script that calls pyxel.run)
pyxel app2html <folder>.pyxapp    # → <folder>.html
```
Move the HTML file to `web-build/index.html`.

## Gotchas
- The page loads Pyxel's web runtime from a CDN: the player needs internet the first time.
- Only Pyxel and the Python standard library are available (plus pure-Python packages you bundle). No `pygame`, no native extensions.
- Paths to `.pyxres` must be relative to the app folder.
- Phones: Pyxel's web player has a virtual gamepad (`pyxel app2html` + `?gamepad=enabled` in the URL, or launch through `pyxel.github.io`).
