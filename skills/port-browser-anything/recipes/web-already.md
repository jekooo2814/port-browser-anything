# Already web (HTML/JS, Construct, Twine, Phaser, Three.js…)

**Difficulty ★☆☆☆☆**

- **Plain HTML/JS:** copy the files into `web-build/` (or publish the folder as it is).
- **npm projects (Phaser, PixiJS, Three.js, Babylon.js, Kaboom/KAPLAY, Excalibur, PlayCanvas engine…):** `npm install && npm run build`; the output (`dist/`, `build/`) is `web-build/`.
  - **Vite:** set `base: "./"` in `vite.config.*` so it works from a sub-folder (GitHub Pages). **Webpack:** `output.publicPath = "auto"` or `"./"`. **Create React App:** `"homepage": "."` in package.json.
  - Never publish `node_modules/` or the source `index.html` that loads `/src/main.ts`: publish the built output.
- **Construct, GDevelop, GB Studio:** see `construct.md`, `gdevelop.md`, `gb-studio.md`.
- **Twine, Ink, Bitsy, ChoiceScript…:** see `interactive-fiction.md`.
- **PlayCanvas editor / Pixel Game Maker MV / other web-first tools:** use their "download/export for web" button.

Then the usual: `pba check web-build`, `pba wrap web-build` (optional: PWA, touch controls), `pba serve web-build`, `pba deploy web-build`.
