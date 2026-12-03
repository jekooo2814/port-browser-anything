# Contributing

Thanks for helping more games reach the browser!

## Add or improve a recipe
1. Create `skills/port-browser-anything/recipes/<id>.md`: title `# <Engine> → Web`, strategy + difficulty line, numbered steps, a **Gotchas** list. Short and exact — agents follow it literally.
2. Add a detector in `src/detect.mjs` (`DETECTORS`) pointing to the recipe, and the tools it needs in `src/tools.mjs` (`RECIPE_TOOLS`).
3. Add a detection case to `test/cli.test.mjs` and run `npm test`.
4. Add a row to the recipes table in `README.md`.

## Rules
- Zero runtime dependencies in the CLI (it runs through `npx port-browser-anything`).
- Only document legal paths: no ROM sites, no DRM circumvention.
- Test claims: if a recipe says a flag works, you have run it.
