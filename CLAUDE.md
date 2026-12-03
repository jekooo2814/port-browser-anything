# Notes for AI agents working on THIS repository

- The product is `skills/port-browser-anything/SKILL.md` + `recipes/` (what agents follow when porting) and the zero-dependency CLI in `bin/` + `src/`.
- If a user asks you to port *their* project, follow `skills/port-browser-anything/SKILL.md`.
- Keep the CLI dependency-free and Node ≥ 18 compatible. Run `npm test` after changes.
- Every detector in `src/detect.mjs` must point to an existing recipe (a test enforces it).
- Everything in this repository (docs, site, CLI output, recipes) is written in English.
- The CLI also runs as an MCP server (`src/mcp.mjs`): keep CLI commands and MCP tools in sync.
