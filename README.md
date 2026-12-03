<h1 align="center">🌐 Port Browser Anything</h1>

<p align="center">
<b>Bring any game or app to the web browser — your AI agent does the hard part.</b><br>
Godot · Unity · GameMaker · Construct · GDevelop · pygame · Pyxel · C/C++ · Rust · Go · C# · Java · Kotlin · Flutter · Qt · LÖVE · Ren'Py · RPG Maker · AGS · Twine · Flash · DOS · Doom · and more
</p>

<p align="center">
<a href="#-quick-start"><img src="https://img.shields.io/badge/Quick_Start-2_min-blue?style=for-the-badge" alt="Quick start"></a>
<a href="https://jekooo2814.github.io/port-browser-anything/"><img src="https://img.shields.io/badge/Prompt_builder-open-ff69b4?style=for-the-badge" alt="Prompt builder"></a>
<a href="skills/port-browser-anything/recipes"><img src="https://img.shields.io/badge/Recipes-41-green?style=for-the-badge" alt="41 recipes"></a>
<a href="https://www.npmjs.com/package/port-browser-anything"><img src="https://img.shields.io/npm/v/port-browser-anything?style=for-the-badge&color=cb3837" alt="npm"></a>
<a href="https://github.com/jekooo2814/port-browser-anything/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/jekooo2814/port-browser-anything/ci.yml?style=for-the-badge&label=CI" alt="CI"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="MIT"></a>
</p>

---

You made a game (or own one with its source) and you want people to **play it from a link** — no download, no install, on PC or phone.

**Port Browser Anything** gives your AI coding agent (Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode…) everything it needs to do that:

- 📘 **A porting playbook** ([`SKILL.md`](skills/port-browser-anything/SKILL.md)) — analyse, pick the cheapest strategy, port, verify, publish, report in plain words.
- 📚 **41 engine recipes** — exact steps and gotchas for each engine, language and file format.
- 🧰 **A zero-dependency CLI** that detects the engine, catches the mistakes that break web builds, fixes threads and audio, serves, zips and deploys.
- 🔌 **An MCP server**, so any MCP app can use the same tools.
- 🩺 **A troubleshooting guide** that maps browser console errors to fixes.

You don't need to know how to code: the agent does the work and explains each step.
Inspired by the *-anything* family ([CLI-Anything](https://github.com/HKUDS/CLI-Anything), [rust-anything](https://github.com/erkamyaman/rust-anything)…): one skill, any input.

## ⚡ Quick start

**1. Open your AI coding agent in your game's folder and paste:**

```text
Port this project so it runs in a web browser using port-browser-anything
(https://github.com/jekooo2814/port-browser-anything). Run `npx port-browser-anything go` here, read
skills/port-browser-anything/SKILL.md from that repo and follow it step by step until
`npx port-browser-anything check web-build` has no errors. Then help me publish it.
I have no programming experience: explain each step simply and only ask me when you need me.
```

**2.** Answer its questions and click what it asks you to click.
**3.** Play your game at `http://localhost:8080`, then publish it for free on GitHub Pages or itch.io.

> 🧭 **Never used an AI coding agent?** Install [Node.js](https://nodejs.org) (LTS) and [Claude Code](https://claude.com/claude-code) (or Cursor / Codex / Gemini CLI / VS Code + Copilot), open your game's folder in it and paste the text above. That's all.
> 🎛️ **Prefer clicking?** The [prompt builder](https://jekooo2814.github.io/port-browser-anything/) asks you 3 questions and writes the prompt for you.

## 🔧 Install it once (optional)

| Where | How |
|---|---|
| **Claude Code / Codex skill** | `npx port-browser-anything setup` — then just say *"port this to the browser"* |
| **Per project** (Cursor, Gemini CLI, Copilot, Windsurf, AGENTS.md) | `npx port-browser-anything setup --project` |
| **Claude Code plugin** (skill + MCP) | `/plugin marketplace add jekooo2814/port-browser-anything` then `/plugin install port-browser-anything` |
| **Global CLI** | `npm install -g port-browser-anything` → `pba <command>` |

### MCP server

Any app that speaks the [Model Context Protocol](https://modelcontextprotocol.io) can use the helpers as tools
(`get_workflow`, `detect_project`, `get_recipe`, `list_recipes`, `check_tools`, `check_build`, `wrap_build`, `serve_build`, `zip_build`, `write_deploy_workflow`, `get_troubleshooting`, `make_prompt`).

```sh
claude mcp add port-browser-anything -- npx -y port-browser-anything mcp     # Claude Code
codex mcp add port-browser-anything -- npx -y port-browser-anything mcp      # Codex
gemini mcp add port-browser-anything npx -y port-browser-anything mcp        # Gemini CLI
```

Claude Desktop, Cursor, Windsurf, Cline… (`mcpServers` JSON; VS Code uses `"servers"` in `.vscode/mcp.json`):

```json
{
  "mcpServers": {
    "port-browser-anything": { "command": "npx", "args": ["-y", "port-browser-anything", "mcp"] }
  }
}
```

## 🧠 How it works

```
 your project ──► detect ──► recipe ──► build into web-build/ ──► check ──► serve & play ──► wrap ──► zip / deploy
                   │            │               ▲                   │
                   │            │               └───── fix & repeat ┘  (troubleshooting.md)
                   │            └─ A. engine web export   B. recompile to WebAssembly
                   │               C. web emulator / VM    D. rewrite (last resort)
                   └─ engine + version, web blockers (threads, sockets, DLLs, Steam, blocking loops…)
```

The agent follows [`SKILL.md`](skills/port-browser-anything/SKILL.md): **analyse → choose the cheapest strategy → port loop → definition of done → publish → plain-language report**.
"Done" is not "it compiled": it loads with no console errors, you reach gameplay, every input and the audio work, saves survive a reload, and it works from a sub-folder URL.

## 🧰 The helper CLI

Zero dependencies, Node ≥ 18, Windows / macOS / Linux. Run it with `npx port-browser-anything <command>` (written `pba` below).

| Command | What it does |
|---|---|
| `go [folder]` | Detects the project, checks your tools, prints the prompt for your agent |
| `detect [folder]` | Recognises 47 kinds of project, the **engine version** and likely **web blockers**; picks the recipe (`--json`) |
| `doctor [folder]` | Lists the tools the recipe needs and how to install the missing ones |
| `recipes` / `recipe <name>` | Lists all recipes / prints one (`pba recipe godot`) |
| `prompt [folder]` | Ready-to-paste prompt for any AI (`--target pages\|itch\|local`) |
| `check <build>` | Finds what breaks web builds: no `index.html`, wrong-case file names (also inside JS), absolute paths, backslashes, missing files, `http://` mixed content, files > 100 MB, > 1000 files or > 500 MB (itch.io), `.br/.gz` on hosts that can't serve them, threads without cross-origin isolation, unbuilt `.ts` sources, `node_modules`, dev files |
| `wrap <build>` | Makes it publish-ready: service worker that enables threads on GitHub Pages/itch.io, **audio unlock** on first click, PWA manifest, mobile viewport, `--fullscreen` button, `--touch "ArrowLeft,ArrowRight,Space"` on-screen controls that press real keys |
| `serve <build>` | Local server with the right `.wasm` MIME, `Content-Encoding` for `.br/.gz`, COOP/COEP headers, no cache, next free port, `--open` |
| `zip <build>` | itch.io / Newgrounds / Game Jolt zip with `index.html` at the root (checks first) |
| `deploy <build>` | Writes a GitHub Actions workflow that publishes the build to GitHub Pages |
| `troubleshoot` | Browser console errors → causes → fixes |
| `setup` | Installs the skill (`--project` for per-project agent files) |
| `mcp` | Runs the MCP server over stdio |

## 📚 Recipes

| What you have | Strategy | Difficulty | Recipe |
|---|---|:-:|---|
| **Godot** 3 / 4 | Built-in Web export | ★☆☆☆☆ | [godot](skills/port-browser-anything/recipes/godot.md) |
| **Construct** 2 / 3 · **GDevelop** · **GB Studio** | Built-in export | ★☆☆☆☆ | [construct](skills/port-browser-anything/recipes/construct.md) · [gdevelop](skills/port-browser-anything/recipes/gdevelop.md) · [gb-studio](skills/port-browser-anything/recipes/gb-studio.md) |
| **Defold** · **PICO-8** · **Scratch** | Built-in export / TurboWarp | ★☆☆☆☆ | [defold](skills/port-browser-anything/recipes/defold.md) · [pico8](skills/port-browser-anything/recipes/pico8.md) · [scratch](skills/port-browser-anything/recipes/scratch.md) |
| **Pyxel** | `pyxel app2html` | ★☆☆☆☆ | [pyxel](skills/port-browser-anything/recipes/pyxel.md) |
| **Twine · Ink · Inform · ChoiceScript · Bitsy · PuzzleScript** | Built-in / Parchment / inkjs | ★☆☆☆☆ | [interactive-fiction](skills/port-browser-anything/recipes/interactive-fiction.md) |
| Plain HTML/JS, **Phaser, PixiJS, Three.js, Babylon.js**, Vite/Webpack | Already web: build & publish | ★☆☆☆☆ | [web-already](skills/port-browser-anything/recipes/web-already.md) |
| **Processing** sketches | Translate to p5.js | ★☆☆☆☆ | [processing](skills/port-browser-anything/recipes/processing.md) |
| **RPG Maker** MV/MZ · 2000/2003 · XP/VX/Ace | Deployment · EasyRPG · mkxp | ★–★★★ | [rpgmaker](skills/port-browser-anything/recipes/rpgmaker.md) |
| **Flash** `.swf` | Ruffle | ★☆☆☆☆ | [flash](skills/port-browser-anything/recipes/flash.md) |
| Console **homebrew ROMs** | EmulatorJS | ★☆☆☆☆ | [emulated-rom](skills/port-browser-anything/recipes/emulated-rom.md) |
| **Unity** | WebGL (WebGPU experimental) | ★★☆☆☆ | [unity](skills/port-browser-anything/recipes/unity.md) |
| **GameMaker** | HTML5 / GX.games | ★★☆☆☆ | [gamemaker](skills/port-browser-anything/recipes/gamemaker.md) |
| **Ren'Py** | Web build | ★★☆☆☆ | [renpy](skills/port-browser-anything/recipes/renpy.md) |
| **Adventure Game Studio** | Web target (3.6+) | ★★☆☆☆ | [ags](skills/port-browser-anything/recipes/ags.md) |
| **Cocos Creator** / Cocos2d | Web Mobile build | ★★☆☆☆ | [cocos](skills/port-browser-anything/recipes/cocos.md) |
| **Solar2D** (Corona) | HTML5 build (beta) | ★★☆☆☆ | [solar2d](skills/port-browser-anything/recipes/solar2d.md) |
| **Clickteam Fusion** | HTML5 exporter | ★★☆☆☆ | [clickteam](skills/port-browser-anything/recipes/clickteam.md) |
| **Python + pygame** | pygbag | ★★☆☆☆ | [pygame](skills/port-browser-anything/recipes/pygame.md) |
| **LÖVE** / Love2D | love.js | ★★☆☆☆ | [love2d](skills/port-browser-anything/recipes/love2d.md) |
| **Rust** (Bevy, macroquad, egui…) | wasm32 + trunk/wasm-bindgen | ★★☆☆☆ | [rust](skills/port-browser-anything/recipes/rust.md) |
| **Go** (Ebitengine) | `GOOS=js GOARCH=wasm` | ★★☆☆☆ | [go](skills/port-browser-anything/recipes/go.md) |
| **Haxe** (OpenFL, HaxeFlixel, Heaps) | html5 target | ★★☆☆☆ | [haxe](skills/port-browser-anything/recipes/haxe.md) |
| **Flutter / Flame** | `flutter build web` | ★★☆☆☆ | [flutter](skills/port-browser-anything/recipes/flutter.md) |
| **Ruby** (DragonRuby, DXRuby, scripts) | DragonRuby HTML5 · DXOpal · ruby.wasm | ★–★★★ | [ruby](skills/port-browser-anything/recipes/ruby.md) |
| **Electron** app | Strip Node APIs | ★★☆☆☆ | [electron](skills/port-browser-anything/recipes/electron.md) |
| **MS-DOS** | js-dos | ★★☆☆☆ | [dos](skills/port-browser-anything/recipes/dos.md) |
| **SCUMM / Sierra** adventure data | ScummVM WebAssembly | ★★☆☆☆ | [scummvm](skills/port-browser-anything/recipes/scummvm.md) |
| **Doom / Quake / Build** data (WAD, PAK, GRP) | Wasm source ports · js-dos | ★★☆☆☆ | [doom-quake](skills/port-browser-anything/recipes/doom-quake.md) |
| **C / C++** (SDL, raylib, OpenGL, SFML) | Emscripten | ★★★☆☆ | [c-cpp](skills/port-browser-anything/recipes/c-cpp.md) |
| **Qt** (Widgets / QML) | Qt for WebAssembly | ★★★☆☆ | [qt](skills/port-browser-anything/recipes/qt.md) |
| **Zig · Odin · Nim · D** | Emscripten / wasm32 | ★★★☆☆ | [zig-odin-nim](skills/port-browser-anything/recipes/zig-odin-nim.md) |
| **C#** (MonoGame, FNA, .NET) | KNI / Blazor WebAssembly | ★★★☆☆ | [csharp](skills/port-browser-anything/recipes/csharp.md) |
| **Java** (libGDX, Swing, jar) | TeaVM / GWT / CheerpJ | ★★★☆☆ | [java](skills/port-browser-anything/recipes/java.md) |
| **Kotlin** (KorGE, Compose Multiplatform) | Kotlin/Wasm · JS | ★★★☆☆ | [kotlin](skills/port-browser-anything/recipes/kotlin.md) |
| **Python apps** (CLI, tkinter, Streamlit) | Pyodide / PyScript / stlite | ★★★☆☆ | [python-app](skills/port-browser-anything/recipes/python-app.md) |
| **Unreal Engine** | Honest options | ★★★★★ | [unreal](skills/port-browser-anything/recipes/unreal.md) |
| **Windows `.exe`, no source** | Find the engine / Boxedwine / rewrite | ★★★★★ | [windows-exe](skills/port-browser-anything/recipes/windows-exe.md) |

Nothing fits? The agent uses the closest recipe for the language and the strategy ladder — and you can [ask for a recipe](https://github.com/jekooo2814/port-browser-anything/issues/new?template=port-request.yml).

## 🩺 When something breaks

[`troubleshooting.md`](skills/port-browser-anything/troubleshooting.md) (or `pba troubleshoot`) covers black screens, `404 .wasm`, wrong MIME types, `SharedArrayBuffer is not defined`, Unity `.br` errors, silent audio, frozen tabs, lost saves, blurry canvases, keys that scroll the page, iPhone fullscreen, itch.io upload errors and more.

## 🌍 Where to publish

| Host | Free | Threads (SharedArrayBuffer) | How |
|---|:-:|---|---|
| **GitHub Pages** | ✅ | via `pba wrap` service worker | `pba deploy web-build`, then Settings → Pages → GitHub Actions |
| **itch.io** | ✅ | tick *SharedArrayBuffer support* | `pba zip web-build`, upload as HTML (≤ 1000 files, ≤ 500 MB) |
| **Netlify / Cloudflare Pages** | ✅ | `_headers` file with COOP/COEP | drag-and-drop `web-build/` |
| **Newgrounds / Game Jolt / CrazyGames / Poki** | ✅ | varies | the same zip; check each portal's rules |

## 🧪 Example

[`examples/pygame-hello`](examples/pygame-hello) is a tiny pygame game written the browser-friendly way:

```sh
npx port-browser-anything detect examples/pygame-hello   # → Python + pygame, recipe pygame
pip install pygbag && python -m pygbag examples/pygame-hello   # → http://localhost:8000
```

## ⚖️ Responsible use

Port things **you made or have the right to redistribute**. This project does not help with pirated games, commercial ROMs, cracked software or ripped assets.
The agent always works on a **copy** of your project.

## 🤝 Contributing

New recipe, better detection, an example for your favourite engine? See [CONTRIBUTING.md](CONTRIBUTING.md). Maintainers: releases are described in [PUBLISHING.md](PUBLISHING.md).

## License

[MIT](LICENSE)
