<h1 align="center">🌐 Port Browser Anything</h1>

<p align="center">
<b>Bring any game or app to the web browser — with your AI agent doing the hard part.</b><br>
Godot · Unity · pygame · C/C++ · Rust · Go · C# · Java · LÖVE · Ren'Py · RPG Maker · GameMaker · Flash · DOS · Electron · Python · and more
</p>

<p align="center">
<a href="#-quick-start"><img src="https://img.shields.io/badge/Quick_Start-2_min-blue?style=for-the-badge" alt="Quick start"></a>
<a href="https://jekooo2814.github.io/port-browser-anything/"><img src="https://img.shields.io/badge/Prompt_builder-open-ff69b4?style=for-the-badge" alt="Prompt builder"></a>
<a href="skills/port-browser-anything/recipes"><img src="https://img.shields.io/badge/Recipes-24-green?style=for-the-badge" alt="Recipes"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="MIT"></a>
</p>

<p align="center"><a href="README.es.md">🇪🇸 Leer en español</a></p>

---

You made a game (or found the source of one you own) and you want people to **play it with a link** — no download, no install, on PC or phone.
Port Browser Anything gives your AI coding agent (Claude Code, Codex, Cursor, Gemini CLI, OpenCode…) a **step-by-step porting playbook**, **24 engine recipes** and a small **helper CLI** that catches the mistakes that break web builds. You don't need to know how to code: the agent does the work and explains each step in plain words.

Inspired by the *-anything* family ([CLI-Anything](https://github.com/HKUDS/CLI-Anything), [rust-anything](https://github.com/erkamyaman/rust-anything)…): one skill, any input.

## ⚡ Quick start

**1. Paste this into your AI coding agent**, opened in your game's folder:

```text
Port this project so it runs in a web browser using port-browser-anything
(https://github.com/jekooo2814/port-browser-anything). Clone that repo into my home folder (not into this project),
install its CLI with `npm install -g <that folder>` and run `pba go` here. Read
skills/port-browser-anything/SKILL.md from that repo and follow it step by step until
`pba check web-build` has no errors. Then help me publish it.
I have no programming experience: explain each step simply and only ask me when you need me.
```

**2.** Answer its questions, click what it asks you to click.
**3.** Play your game at `http://localhost:8080`, then publish it for free on GitHub Pages or itch.io.

> 🧭 Never used an AI coding agent? Install [Claude Code](https://claude.com/claude-code) (or Cursor / Codex / Gemini CLI), open the folder of your game in it and paste the text above. That's all.
> 🎛️ Prefer clicking? The [prompt builder](https://jekooo2814.github.io/port-browser-anything/) asks you 3 questions and writes the prompt for you.

### Install the skill permanently (optional)

```sh
git clone --depth 1 https://github.com/jekooo2814/port-browser-anything.git
npm install -g ./port-browser-anything      # now `pba` works everywhere
```
(If global install is not allowed: `node port-browser-anything/bin/pba.mjs <command>`.)

```sh
pba setup             # Claude Code + Codex skill
pba setup --project   # + AGENTS.md, GEMINI.md, Cursor rule in this project
```

Claude Code plugin:

```text
/plugin marketplace add jekooo2814/port-browser-anything
/plugin install port-browser-anything
```

Then just say: *"port this to the browser"*.

## 🧠 How it works

```
 your project ──► detect ──► recipe ──► build into web-build/ ──► check ──► serve & play ──► deploy
                   │            │               ▲                   │
                   │            │               └───── fix & repeat ┘
                   │            └─ A. engine web export   B. recompile to WebAssembly
                   │               C. web emulator / VM    D. rewrite (last resort)
                   └─ engine, version, web blockers (threads, sockets, DLLs, file system…)
```

The agent follows [`SKILL.md`](skills/port-browser-anything/SKILL.md): **analyse → choose the cheapest strategy → port loop → definition of done → publish → plain-language report**.
"Done" is not "it compiled": it loads with no console errors, you reach gameplay, inputs and audio work, saves survive a reload and it works from a sub-folder URL.

## 🧰 The helper CLI (`pba`)

Zero dependencies, Node ≥ 18. Install it as shown above, then `pba <command>`.

| Command | What it does |
|---|---|
| `go [folder]` | Detects the project, checks your tools, prints the prompt for your agent |
| `detect [folder]` | Recognises 29 kinds of project (engines, languages, formats) and picks the recipe (`--json`) |
| `doctor [folder]` | Lists the tools the recipe needs and how to install the missing ones |
| `prompt [folder]` | Ready-to-paste prompt for any AI (`--target itch`) |
| `recipes` | All porting recipes |
| `check <build>` | Finds what breaks web builds: wrong-case file names, absolute paths, missing files, files > 100 MB, > 1000 files (itch.io), `.br/.gz` on hosts that can't serve them, threads without cross-origin isolation, dev files |
| `wrap <build>` | Makes a build publish-ready: service worker that enables threads on GitHub Pages/itch.io, PWA manifest, mobile viewport, `--touch "ArrowLeft,ArrowRight,Space"` on-screen controls that press real keys |
| `serve <build>` | Local server with correct `.wasm` MIME, `Content-Encoding` for Unity/Emscripten `.br/.gz`, COOP/COEP headers, no cache |
| `deploy <build>` | Writes a GitHub Actions workflow that publishes the build to GitHub Pages |
| `setup` | Installs the skill for Claude Code / Codex (`--project`: AGENTS.md, GEMINI.md, Cursor rule) |

## 📚 Recipes

| What you have | Strategy | Difficulty | Recipe |
|---|---|:-:|---|
| Godot 3 / 4 | Built-in Web export | ★☆☆☆☆ | [godot](skills/port-browser-anything/recipes/godot.md) |
| Construct, Twine, Phaser, plain HTML | Already web | ★☆☆☆☆ | [web-already](skills/port-browser-anything/recipes/web-already.md) |
| Defold · PICO-8 · Scratch | Built-in export / TurboWarp | ★☆☆☆☆ | [defold](skills/port-browser-anything/recipes/defold.md) · [pico8](skills/port-browser-anything/recipes/pico8.md) · [scratch](skills/port-browser-anything/recipes/scratch.md) |
| RPG Maker MV/MZ · 2000/2003 · XP/VX | Deployment · EasyRPG · mkxp | ★–★★★ | [rpgmaker](skills/port-browser-anything/recipes/rpgmaker.md) |
| Flash `.swf` | Ruffle | ★☆☆☆☆ | [flash](skills/port-browser-anything/recipes/flash.md) |
| Homebrew ROMs | EmulatorJS | ★☆☆☆☆ | [emulated-rom](skills/port-browser-anything/recipes/emulated-rom.md) |
| Unity | WebGL build | ★★☆☆☆ | [unity](skills/port-browser-anything/recipes/unity.md) |
| GameMaker | HTML5 / GX.games | ★★☆☆☆ | [gamemaker](skills/port-browser-anything/recipes/gamemaker.md) |
| Ren'Py | Web build | ★★☆☆☆ | [renpy](skills/port-browser-anything/recipes/renpy.md) |
| Python + pygame | pygbag | ★★☆☆☆ | [pygame](skills/port-browser-anything/recipes/pygame.md) |
| LÖVE / Love2D | love.js | ★★☆☆☆ | [love2d](skills/port-browser-anything/recipes/love2d.md) |
| Rust (Bevy, macroquad, egui…) | wasm32 + trunk/wasm-bindgen | ★★☆☆☆ | [rust](skills/port-browser-anything/recipes/rust.md) |
| Go (Ebitengine) | `GOOS=js GOARCH=wasm` | ★★☆☆☆ | [go](skills/port-browser-anything/recipes/go.md) |
| Haxe (OpenFL, HaxeFlixel, Heaps) | html5 target | ★★☆☆☆ | [haxe](skills/port-browser-anything/recipes/haxe.md) |
| Electron app | Strip Node APIs | ★★☆☆☆ | [electron](skills/port-browser-anything/recipes/electron.md) |
| MS-DOS | js-dos | ★★☆☆☆ | [dos](skills/port-browser-anything/recipes/dos.md) |
| C / C++ (SDL, raylib, OpenGL) | Emscripten | ★★★☆☆ | [c-cpp](skills/port-browser-anything/recipes/c-cpp.md) |
| C# (MonoGame, FNA, .NET) | KNI / Blazor WebAssembly | ★★★☆☆ | [csharp](skills/port-browser-anything/recipes/csharp.md) |
| Java (libGDX, Swing, jar) | TeaVM / GWT / CheerpJ | ★★★☆☆ | [java](skills/port-browser-anything/recipes/java.md) |
| Python apps (CLI, tkinter, Streamlit) | Pyodide / PyScript / stlite | ★★★☆☆ | [python-app](skills/port-browser-anything/recipes/python-app.md) |
| Unreal Engine | Honest options | ★★★★★ | [unreal](skills/port-browser-anything/recipes/unreal.md) |
| Windows `.exe`, no source | Find engine / Boxedwine / rewrite | ★★★★★ | [windows-exe](skills/port-browser-anything/recipes/windows-exe.md) |

## 🧪 Example

[`examples/pygame-hello`](examples/pygame-hello) is a tiny pygame game written the browser-friendly way:

```sh
pba detect examples/pygame-hello   # → Python + pygame, recipe pygame
pip install pygbag && python -m pygbag examples/pygame-hello                 # → http://localhost:8000
```

## ⚖️ Responsible use

Port things **you made or have the right to redistribute**. This project does not help with pirated games, commercial ROMs or ripped assets.
Always let the agent work on a **copy** of your project.

## 🤝 Contributing

New recipe, better detection, an example for your favourite engine? See [CONTRIBUTING.md](CONTRIBUTING.md). Ask for an engine with a [port request](https://github.com/jekooo2814/port-browser-anything/issues/new?template=port-request.yml).

## License

[MIT](LICENSE)
