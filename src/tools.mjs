// Which command-line tools each recipe needs, and how to install them.
import { spawnSync } from "node:child_process";

const T = {
  node: { cmd: "node", args: ["--version"], why: "runs this CLI and the local server", install: "https://nodejs.org (LTS)" },
  git: { cmd: "git", args: ["--version"], why: "version control / GitHub Pages", install: "https://git-scm.com" },
  python: { cmd: process.platform === "win32" ? "python" : "python3", args: ["--version"], why: "Python projects", install: "https://python.org (tick 'Add to PATH')" },
  pip: { cmd: process.platform === "win32" ? "pip" : "pip3", args: ["--version"], why: "installs pygbag", install: "comes with Python" },
  pygbag: { cmd: process.platform === "win32" ? "python" : "python3", args: ["-m", "pygbag", "--version"], why: "packs pygame games for the web", install: "pip install pygbag" },
  emcc: { cmd: "emcc", args: ["--version"], why: "compiles C/C++ to WebAssembly (Emscripten)", install: "https://emscripten.org/docs/getting_started/downloads.html" },
  cmake: { cmd: "cmake", args: ["--version"], why: "C/C++ builds", install: "https://cmake.org/download" },
  cargo: { cmd: "cargo", args: ["--version"], why: "Rust builds", install: "https://rustup.rs" },
  "wasm-bindgen": { cmd: "wasm-bindgen", args: ["--version"], why: "Rust → JS glue", install: "cargo install wasm-bindgen-cli" },
  trunk: { cmd: "trunk", args: ["--version"], why: "Rust web bundler (optional)", install: "cargo install trunk" },
  go: { cmd: "go", args: ["version"], why: "Go builds", install: "https://go.dev/dl" },
  dotnet: { cmd: "dotnet", args: ["--version"], why: ".NET builds / wasm-tools", install: "https://dotnet.microsoft.com/download" },
  java: { cmd: "java", args: ["-version"], why: "Java builds", install: "https://adoptium.net" },
  haxe: { cmd: "haxe", args: ["--version"], why: "Haxe builds", install: "https://haxe.org/download" },
  godot: { cmd: "godot", args: ["--version"], why: "exports Godot projects (optional: you can use the editor)", install: "https://godotengine.org/download" },
  flutter: { cmd: "flutter", args: ["--version"], why: "builds Flutter apps for the web", install: "https://docs.flutter.dev/get-started/install" },
  gradle: { cmd: process.platform === "win32" ? "gradlew.bat" : "./gradlew", args: ["--version"], why: "Kotlin / Java builds (project wrapper)", install: "comes with the project (gradlew)" },
  qmake: { cmd: "qmake", args: ["--version"], why: "Qt builds (install Qt for WebAssembly)", install: "https://doc.qt.io/qt-6/wasm.html" },
  zig: { cmd: "zig", args: ["version"], why: "Zig builds", install: "https://ziglang.org/download" },
  ruby: { cmd: "ruby", args: ["--version"], why: "Ruby projects", install: "https://www.ruby-lang.org" },
  pyxel: { cmd: process.platform === "win32" ? "python" : "python3", args: ["-c", "__import__('pyxel')"], why: "packs Pyxel games for the web", install: "pip install pyxel" },
  npx: { cmd: process.platform === "win32" ? "npx.cmd" : "npx", args: ["--version"], why: "runs web packagers (love.js, electron shims)", install: "comes with Node.js" },
};

export const RECIPE_TOOLS = {
  "web-already": ["node"],
  godot: ["node", "godot"],
  unity: ["node"],
  unreal: ["node"],
  gamemaker: ["node"],
  defold: ["node"],
  renpy: ["node"],
  rpgmaker: ["node"],
  love2d: ["node", "npx"],
  pico8: ["node"],
  scratch: ["node"],
  pygame: ["node", "python", "pip", "pygbag"],
  "python-app": ["node", "python"],
  rust: ["node", "cargo", "wasm-bindgen"],
  go: ["node", "go"],
  csharp: ["node", "dotnet"],
  java: ["node", "java"],
  haxe: ["node", "haxe"],
  "c-cpp": ["node", "emcc", "cmake"],
  electron: ["node", "npx"],
  flash: ["node"],
  dos: ["node"],
  "windows-exe": ["node"],
  "emulated-rom": ["node"],
  construct: ["node"],
  gdevelop: ["node"],
  "gb-studio": ["node"],
  ags: ["node"],
  cocos: ["node"],
  solar2d: ["node"],
  ruby: ["node", "ruby"],
  clickteam: ["node"],
  "interactive-fiction": ["node", "npx"],
  pyxel: ["node", "python", "pyxel"],
  flutter: ["node", "flutter"],
  kotlin: ["node", "java", "gradle"],
  qt: ["node", "emcc", "qmake"],
  "zig-odin-nim": ["node", "emcc", "zig"],
  processing: ["node"],
  scummvm: ["node"],
  "doom-quake": ["node"],
};

export function checkTool(name) {
  const t = T[name];
  if (!t) return { name, ok: false, version: null, why: "", install: "" };
  const opts = { encoding: "utf8", timeout: 15000 };
  // On Windows many tools are .cmd shims that need a shell; args here are constants, never user input.
  const r = process.platform === "win32"
    ? spawnSync([t.cmd, ...t.args].join(" "), { ...opts, shell: true })
    : spawnSync(t.cmd, t.args, opts);
  const outText = `${r.stdout || ""}${r.stderr || ""}`.trim().split(/\r?\n/)[0] || "";
  return { name, ok: r.status === 0, version: r.status === 0 ? outText : null, why: t.why, install: t.install };
}

export function toolsFor(recipe) {
  return (RECIPE_TOOLS[recipe] || ["node"]).map(checkTool);
}
