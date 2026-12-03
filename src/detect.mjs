// Engine / language detection. Pure Node, no dependencies.
// Each detector returns a score (0 = no match). Highest score wins.
import fs from "node:fs";
import path from "node:path";

const IGNORE = new Set([
  "node_modules", ".git", ".hg", ".svn", "target", "build", "dist", "Library",
  "Temp", "obj", "bin", ".godot", ".import", "__pycache__", ".venv", "venv",
  ".idea", ".vscode", "Intermediate", "Saved", "DerivedDataCache", "Binaries",
]);

/** Walk a directory (bounded) and return relative file paths. */
export function listFiles(root, { maxFiles = 20000, maxDepth = 6 } = {}) {
  const out = [];
  const walk = (dir, depth) => {
    if (out.length >= maxFiles || depth > maxDepth) return;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (out.length >= maxFiles) return;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (!IGNORE.has(e.name)) walk(full, depth + 1);
      } else if (e.isFile()) {
        out.push(path.relative(root, full).split(path.sep).join("/"));
      }
    }
  };
  walk(root, 0);
  return out;
}

function read(root, rel, max = 200_000) {
  try {
    const fd = fs.openSync(path.join(root, rel), "r");
    const buf = Buffer.alloc(max);
    const n = fs.readSync(fd, buf, 0, max, 0);
    fs.closeSync(fd);
    return buf.subarray(0, n).toString("utf8");
  } catch { return ""; }
}

const ext = (f) => path.extname(f).toLowerCase();
const base = (f) => path.basename(f).toLowerCase();
const has = (files, pred) => files.some(pred);
const count = (files, pred) => files.filter(pred).length;

function grepAny(root, files, pred, re, limit = 60) {
  let n = 0;
  for (const f of files) {
    if (!pred(f)) continue;
    if (n++ >= limit) break;
    if (re.test(read(root, f, 60_000))) return f;
  }
  return null;
}

/**
 * Detectors. `recipe` is the file name in docs/recipes/ (without .md).
 * `difficulty`: 1 (one click) … 5 (research project).
 */
export const DETECTORS = [
  {
    id: "web", name: "Already a web project (HTML/JS)", recipe: "web-already", difficulty: 1,
    test: ({ files, root }) => {
      if (!has(files, (f) => base(f) === "index.html")) return 0;
      if (grepAny(root, files, (f) => base(f) === "index.html", /tw-storydata/)) return 0; // twine handles it
      return 10;
    },
  },
  {
    id: "godot", name: "Godot Engine", recipe: "godot", difficulty: 1,
    test: ({ files }) => has(files, (f) => base(f) === "project.godot") ? 100 : 0,
  },
  {
    id: "unity", name: "Unity", recipe: "unity", difficulty: 2,
    test: ({ files }) =>
      has(files, (f) => f.endsWith("ProjectSettings/ProjectVersion.txt")) ? 100
        : has(files, (f) => ext(f) === ".unity") && has(files, (f) => f.startsWith("Assets/")) ? 80 : 0,
  },
  {
    id: "unreal", name: "Unreal Engine", recipe: "unreal", difficulty: 5,
    test: ({ files }) => has(files, (f) => ext(f) === ".uproject") ? 100 : 0,
  },
  {
    id: "gamemaker", name: "GameMaker", recipe: "gamemaker", difficulty: 2,
    test: ({ files }) => has(files, (f) => ext(f) === ".yyp" || ext(f) === ".gmx") ? 100 : 0,
  },
  {
    id: "defold", name: "Defold", recipe: "defold", difficulty: 1,
    test: ({ files }) => has(files, (f) => base(f) === "game.project") ? 100 : 0,
  },
  {
    id: "construct", name: "Construct 2/3", recipe: "web-already", difficulty: 1,
    test: ({ files }) => has(files, (f) => ext(f) === ".c3p" || ext(f) === ".capx" || ext(f) === ".c3proj") ? 95 : 0,
  },
  {
    id: "renpy", name: "Ren'Py visual novel", recipe: "renpy", difficulty: 2,
    test: ({ files }) => has(files, (f) => ext(f) === ".rpy" || ext(f) === ".rpyc") ? 95 : 0,
  },
  {
    id: "rpgmaker-mvmz", name: "RPG Maker MV / MZ", recipe: "rpgmaker", difficulty: 1,
    test: ({ files }) =>
      has(files, (f) => /(^|\/)js\/(rpg_core|rmmz_core)\.js$/i.test(f) || ext(f) === ".rpgproject" || ext(f) === ".rmmzproject") ? 100 : 0,
  },
  {
    id: "rpgmaker-old", name: "RPG Maker 2000/2003/XP/VX/VX Ace", recipe: "rpgmaker", difficulty: 3,
    test: ({ files }) =>
      has(files, (f) => ["rpg_rt.ldb", "rpg_rt.lmt"].includes(base(f)) || [".rxproj", ".rvproj", ".rvproj2", ".rgssad", ".rgss2a", ".rgss3a"].includes(ext(f))) ? 95 : 0,
  },
  {
    id: "love2d", name: "LÖVE (Love2D, Lua)", recipe: "love2d", difficulty: 2,
    test: ({ files, root }) => {
      if (has(files, (f) => ext(f) === ".love")) return 95;
      if (!has(files, (f) => base(f) === "main.lua")) return 0;
      return grepAny(root, files, (f) => ext(f) === ".lua", /\blove\.(load|draw|update|graphics)\b/) ? 95 : 0;
    },
  },
  {
    id: "pico8", name: "PICO-8 cartridge", recipe: "pico8", difficulty: 1,
    test: ({ files }) => has(files, (f) => ext(f) === ".p8" || f.toLowerCase().endsWith(".p8.png")) ? 95 : 0,
  },
  {
    id: "scratch", name: "Scratch project", recipe: "scratch", difficulty: 1,
    test: ({ files }) => has(files, (f) => ext(f) === ".sb3" || ext(f) === ".sb2" || ext(f) === ".sb") ? 95 : 0,
  },
  {
    id: "twine", name: "Twine interactive fiction", recipe: "web-already", difficulty: 1,
    test: ({ files, root }) =>
      has(files, (f) => ext(f) === ".twee" || ext(f) === ".tw") ||
      grepAny(root, files, (f) => ext(f) === ".html", /tw-storydata/) ? 90 : 0,
  },
  {
    id: "pygame", name: "Python + pygame", recipe: "pygame", difficulty: 2,
    test: ({ files, root }) =>
      grepAny(root, files, (f) => ext(f) === ".py", /^\s*(import pygame|from pygame)/m, 200) ? 90 : 0,
  },
  {
    id: "python", name: "Python app (CLI / tkinter / scripts)", recipe: "python-app", difficulty: 3,
    test: ({ files }) => count(files, (f) => ext(f) === ".py") > 0 ? 30 : 0,
  },
  {
    id: "rust", name: "Rust (Bevy, macroquad, winit, egui…)", recipe: "rust", difficulty: 2,
    test: ({ files }) => has(files, (f) => base(f) === "cargo.toml") ? 85 : 0,
  },
  {
    id: "go", name: "Go (Ebitengine / generic)", recipe: "go", difficulty: 2,
    test: ({ files }) => has(files, (f) => base(f) === "go.mod") ? 80 : 0,
  },
  {
    id: "monogame", name: "C# MonoGame / FNA / XNA", recipe: "csharp", difficulty: 3,
    test: ({ files, root }) =>
      grepAny(root, files, (f) => ext(f) === ".csproj", /MonoGame|FNA|KNI|Microsoft\.Xna/i) ? 92 : 0,
  },
  {
    id: "dotnet", name: "C# / .NET app", recipe: "csharp", difficulty: 3,
    test: ({ files }) => has(files, (f) => ext(f) === ".csproj" || ext(f) === ".sln") ? 60 : 0,
  },
  {
    id: "libgdx", name: "Java libGDX", recipe: "java", difficulty: 3,
    test: ({ files, root }) =>
      grepAny(root, files, (f) => /build\.gradle(\.kts)?$|pom\.xml$/.test(f), /gdx/i) ? 92 : 0,
  },
  {
    id: "java", name: "Java app (Swing, JavaFX, jar)", recipe: "java", difficulty: 3,
    test: ({ files }) => has(files, (f) => ext(f) === ".jar" || ext(f) === ".java" || base(f) === "pom.xml" || /build\.gradle/.test(f)) ? 55 : 0,
  },
  {
    id: "haxe", name: "Haxe (HaxeFlixel, OpenFL, Heaps)", recipe: "haxe", difficulty: 2,
    test: ({ files }) => has(files, (f) => ext(f) === ".hxml" || base(f) === "project.xml" && has(files, (g) => ext(g) === ".hx")) ? 90 : 0,
  },
  {
    id: "cpp", name: "C / C++ (SDL, raylib, OpenGL, SFML…)", recipe: "c-cpp", difficulty: 3,
    test: ({ files }) => {
      const src = count(files, (f) => [".c", ".cc", ".cpp", ".cxx", ".h", ".hpp"].includes(ext(f)));
      if (!src) return 0;
      return has(files, (f) => base(f) === "cmakelists.txt" || base(f) === "makefile" || base(f) === "meson.build" || ext(f) === ".vcxproj") ? 75 : 50;
    },
  },
  {
    id: "electron", name: "Electron desktop app", recipe: "electron", difficulty: 2,
    test: ({ files, root }) =>
      grepAny(root, files, (f) => base(f) === "package.json", /"electron"\s*:/) ? 90 : 0,
  },
  {
    id: "flash", name: "Adobe Flash (.swf / .fla)", recipe: "flash", difficulty: 1,
    test: ({ files }) => has(files, (f) => ext(f) === ".swf" || ext(f) === ".fla") ? 90 : 0,
  },
  {
    id: "dos", name: "MS-DOS program", recipe: "dos", difficulty: 2,
    test: ({ files }) => {
      const exes = files.filter((f) => [".exe", ".com", ".bat"].includes(ext(f)));
      if (!exes.length) return 0;
      // DOS games usually ship 8.3 upper-case names and no .dll next to them.
      const dlls = count(files, (f) => ext(f) === ".dll");
      const eightThree = exes.filter((f) => /^[A-Z0-9_~-]{1,8}\.(EXE|COM|BAT)$/.test(path.basename(f))).length;
      return dlls === 0 && eightThree > 0 ? 70 : 0;
    },
  },
  {
    id: "windows-exe", name: "Windows program without source code", recipe: "windows-exe", difficulty: 5,
    test: ({ files }) => has(files, (f) => ext(f) === ".exe") ? 20 : 0,
  },
  {
    id: "rom", name: "Console ROM / homebrew (NES, SNES, GB, GBA, MD…)", recipe: "emulated-rom", difficulty: 1,
    test: ({ files }) =>
      has(files, (f) => [".nes", ".sfc", ".smc", ".gb", ".gbc", ".gba", ".md", ".gen", ".sms", ".gg", ".n64", ".z64", ".pce", ".a26", ".nds"].includes(ext(f))) ? 85 : 0,
  },
];

/** Detect what is inside `root`. Returns ranked matches. */
export function detect(root) {
  const files = listFiles(root);
  const ctx = { root, files };
  const results = [];
  for (const d of DETECTORS) {
    let score = 0;
    try { score = d.test(ctx); } catch { score = 0; }
    if (score > 0) results.push({ id: d.id, name: d.name, recipe: d.recipe, difficulty: d.difficulty, score });
  }
  results.sort((a, b) => b.score - a.score);
  const stats = {
    files: files.length,
    sizeMB: Math.round(files.reduce((s, f) => {
      try { return s + fs.statSync(path.join(root, f)).size; } catch { return s; }
    }, 0) / 1e5) / 10,
  };
  return { root: path.resolve(root), matches: results, stats };
}
