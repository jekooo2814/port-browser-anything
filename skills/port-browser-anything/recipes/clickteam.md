# Clickteam Fusion → Web

**Strategy A (export add-on). Difficulty ★★☆☆☆**

## Steps
1. You need **Fusion 2.5 Developer** or the **HTML5 exporter** add-on (paid). Tell the user before they buy anything.
2. Open the `.mfa`, select the application → *Properties → Build type* → **HTML5** (or *HTML5 Final Project*).
3. *Build → Application*, output to `web-build/`.

## Gotchas
- Every extension the game uses must support HTML5 (the editor marks unsupported objects). Replace the ones that don't.
- INI/Array file saves → use the *Local Storage* object.
- Fonts: install them on the page or convert text to images; the browser can't use system fonts the player doesn't have.
- Without the add-on: Strategy D (rewrite, e.g. GDevelop or Construct, which use the same event-sheet logic) reusing all sprites and sounds.
