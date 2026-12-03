# Contributing

Thanks for helping more games reach the browser!

## Add or improve a recipe
1. Create `skills/port-browser-anything/recipes/<id>.md`: title `# <Engine> → Web`, strategy + difficulty line, numbered steps, a **Gotchas** list. Short and exact — agents follow it literally.
2. Add a detector in `src/detect.mjs` (`DETECTORS`) pointing to the recipe, and the tools it needs in `src/tools.mjs` (`RECIPE_TOOLS`).
3. Add a detection case to `test/cli.test.mjs` and run `npm test` (a test checks that every detector has a recipe and a tool list).
4. Add a row to the recipes table in `README.md` and, if it is common, an entry in `ENGINES` in `docs/index.html`.
5. New browser error you solved? Add a row to `skills/port-browser-anything/troubleshooting.md`.

## CLI and MCP server
- `bin/pba.mjs` is the CLI; shared logic lives in `src/` (`lib.mjs`, `detect.mjs`, `check.mjs`, `wrap.mjs`, `serve.mjs`, `zip.mjs`).
- `src/mcp.mjs` exposes the same helpers as MCP tools. When you add a CLI command that an agent would use, add a tool there too.
- Nothing may be printed to stdout in MCP mode except JSON-RPC messages.

## Rules
- Zero runtime dependencies in the CLI (it runs through `npx port-browser-anything`). Node ≥ 18.
- Everything in English.
- Only document legal paths: no ROM sites, no DRM circumvention.
- Test claims: if a recipe says a flag works, you have run it.
