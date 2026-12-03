# Already web (HTML/JS, Construct, Twine, Phaser, Three.js…)

**Difficulty ★☆☆☆☆**

- **Construct 2/3:** *Menu → Export → Web (HTML5)*.
- **Twine:** *Build → Publish to File* → rename to `index.html`.
- **Phaser / Three.js / plain JS:** run the build script (`npm run build`), the output (`dist/`, `build/`) is `web-build/`.
- **GB Studio / Bitsy / Pixel Game Maker…:** use their web export.

Then the usual: `pba check web-build`, `pba wrap web-build` (optional: PWA, touch controls), `pba serve web-build`, `pba deploy web-build`.
