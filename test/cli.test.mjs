import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import zlib from "node:zlib";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { detect, DETECTORS } from "../src/detect.mjs";
import { check } from "../src/check.mjs";
import { wrap } from "../src/wrap.mjs";
import { serve } from "../src/serve.mjs";
import { zipDir, crc32 } from "../src/zip.mjs";
import { RECIPE_TOOLS } from "../src/tools.mjs";
import { listRecipes } from "../src/lib.mjs";

const BIN = fileURLToPath(new URL("../bin/pba.mjs", import.meta.url));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "pba-"));
const write = (root, files) => {
  for (const [f, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), body);
  }
  return root;
};
const NL = "\n";

const cases = [
  ["godot", { "project.godot": "[application]" }],
  ["unity", { "ProjectSettings/ProjectVersion.txt": "m_EditorVersion: 2022.3", "Assets/Main.unity": "" }],
  ["pygame", { "main.py": "import pygame" + NL }],
  ["love2d", { "main.lua": "function love.draw() end" }],
  ["rust", { "Cargo.toml": "[package]" }],
  ["cpp", { "CMakeLists.txt": "", "src/main.cpp": "int main(){}" }],
  ["rpgmaker-mvmz", { "js/rpg_core.js": "", "index.html": "<html>" }],
  ["flash", { "game.swf": "" }],
  ["monogame", { "Game.csproj": "<PackageReference Include=\"MonoGame.Framework.DesktopGL\" />" }],
  ["dos", { "GAME.EXE": "", "DATA.DAT": "" }],
  ["twine", { "story.html": "<tw-storydata name='x'>" }],
  ["gdevelop", { "game.json": "{\"gdVersion\":{\"major\":5}}" }],
  ["gbstudio", { "game.gbsproj": "{}" }],
  ["ags", { "Game.agf": "<AGSEditorDocument/>" }],
  ["solar2d", { "main.lua": "display.newRect(0,0,1,1)", "build.settings": "settings = {}" }],
  ["pyxel", { "main.py": "import pyxel" + NL + "pyxel.init(160,120)" }],
  ["flutter", { "pubspec.yaml": "dependencies:" + NL + "  flutter:" + NL + "    sdk: flutter" }],
  ["qt", { "app.pro": "QT += widgets", "main.cpp": "int main(){}" }],
  ["ink", { "story.ink": "Hello" }],
  ["dragonruby", { "app/main.rb": "def tick args" + NL + "  args.outputs.labels << [0,0,'hi']" + NL + "end" }],
  ["processing", { "sketch.pde": "void setup(){}" }],
  ["doom-quake", { "freedoom1.wad": "" }],
  ["js-bundled", { "package.json": "{\"dependencies\":{\"phaser\":\"^3\"}}", "src/main.js": "" }],
  ["construct", { "game.c3p": "" }],
  ["scummvm", { "MONKEY.000": "", "MONKEY.001": "" }],
];

for (const [id, files] of cases) {
  test(`detects ${id}`, () => {
    const res = detect(write(tmp(), files));
    assert.equal(res.matches[0]?.id, id, JSON.stringify(res.matches));
  });
}

test("every detector recipe has a file and a tool list", () => {
  for (const d of DETECTORS) {
    assert.ok(fs.existsSync(new URL(`../skills/port-browser-anything/recipes/${d.recipe}.md`, import.meta.url)), d.recipe);
    assert.ok(RECIPE_TOOLS[d.recipe], `RECIPE_TOOLS["${d.recipe}"]`);
  }
  assert.ok(listRecipes().length >= 41);
});

test("detect reports engine version and blockers", () => {
  const res = detect(write(tmp(), {
    "project.godot": "config/features=PackedStringArray(\"4.3\", \"GL Compatibility\")",
    "net.gd": "var peer = StreamPeerTCP.new()",
  }));
  assert.equal(res.version, "Godot 4.3");
  assert.ok(res.blockers.some((b) => b.includes("TCP/UDP")), JSON.stringify(res.blockers));
});

test("check finds missing index, wrong case and absolute paths", () => {
  const r = check(write(tmp(), { "game.html": "<script src=\"Game.js\"></script><img src=\"/logo.png\">", "game.js": "" }));
  const msgs = r.issues.map((i) => i.msg).join(NL);
  assert.match(msgs, /No index.html/);
  assert.match(msgs, /case-sensitive/);
  assert.match(msgs, /absolute path/);
});

test("check finds backslashes, http:// and wrong case inside JS", () => {
  const r = check(write(tmp(), {
    "index.html": "<script src=\"js" + String.fromCharCode(92) + "game.js\"></script><script src=\"http://example.com/x.js\"></script>",
    "js/game.js": "load(\"assets/Hero.png\")",
    "assets/hero.png": "x",
  }));
  const msgs = r.issues.map((i) => i.msg).join(NL);
  assert.match(msgs, /backslashes/);
  assert.match(msgs, /mixed content/);
  assert.match(msgs, /Hero\.png.*hero\.png/);
});

test("check flags threads without isolation, wrap fixes it", () => {
  const dir = write(tmp(), { "index.html": "<html><head></head><body><script src='g.js'></script></body></html>", "g.js": "new SharedArrayBuffer(8)" });
  assert.ok(check(dir).issues.some((i) => /SharedArrayBuffer/.test(i.msg)));
  const done = wrap(dir, { name: "T", touch: "ArrowLeft,Space", fullscreen: true });
  assert.equal(done.length, 6);
  assert.ok(!check(dir).issues.some((i) => /SharedArrayBuffer/.test(i.msg)));
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  assert.match(html, /<head>\n  <script src="coi-serviceworker.js">/);
  assert.ok(html.indexOf("coi-serviceworker.js") < html.indexOf("pba-audio-unlock.js"), "coi first, then audio unlock");
  assert.ok(html.indexOf("pba-audio-unlock.js") < html.indexOf("g.js"), "audio unlock before the game");
  assert.match(html, /data-keys="ArrowLeft,Space"/);
  assert.match(html, /pba-fullscreen-button\.js/);
  assert.equal(wrap(dir, { touch: "Space", fullscreen: true }).length, 0, "wrap is idempotent");
});

test("serve sends wasm MIME, brotli encoding, COOP/COEP and blocks traversal", async () => {
  const dir = write(tmp(), { "index.html": "hi", "a.wasm": "x", "b.data.br": "x" });
  const server = await serve(dir, { port: 0, log: () => {} });
  const port = server.address().port;
  const get = (p) => new Promise((ok) => http.get(`http://127.0.0.1:${port}${p}`, (res) => { res.resume(); ok(res); }));
  const w = await get("/a.wasm");
  assert.equal(w.headers["content-type"], "application/wasm");
  assert.equal(w.headers["cross-origin-embedder-policy"], "require-corp");
  const b = await get("/b.data.br");
  assert.equal(b.headers["content-encoding"], "br");
  assert.notEqual((await get("/../../etc/passwd")).statusCode, 200);
  assert.notEqual((await get("/%2e%2e/%2e%2e/etc/passwd")).statusCode, 200);
  assert.equal((await get("/")).statusCode, 200);
  server.close();
});

test("serve falls back to the next port when busy", async () => {
  const dir = write(tmp(), { "index.html": "hi" });
  const a = await serve(dir, { port: 0, log: () => {} });
  const busy = a.address().port;
  const b = await serve(dir, { port: busy, log: () => {}, fallback: true });
  assert.notEqual(b.address().port, busy);
  a.close(); b.close();
});

test("zip puts index.html first and round-trips", () => {
  const big = "hello web ".repeat(500);
  const dir = write(tmp(), { "index.html": big, "assets/a.txt": "abc", "img.png": "PNGDATA" });
  const out = path.join(tmp(), "game.zip");
  assert.equal(zipDir(dir, out).files, 3);
  const buf = fs.readFileSync(out);
  const entries = {};
  let o = 0;
  while (buf.readUInt32LE(o) === 0x04034b50) {
    const method = buf.readUInt16LE(o + 8), crc = buf.readUInt32LE(o + 14), csize = buf.readUInt32LE(o + 18);
    const nlen = buf.readUInt16LE(o + 26), xlen = buf.readUInt16LE(o + 28);
    const name = buf.subarray(o + 30, o + 30 + nlen).toString();
    const body = buf.subarray(o + 30 + nlen + xlen, o + 30 + nlen + xlen + csize);
    const data = method === 8 ? zlib.inflateRawSync(body) : body;
    assert.equal(crc32(data), crc, name);
    entries[name] = data.toString();
    o += 30 + nlen + xlen + csize;
  }
  assert.equal(Object.keys(entries)[0], "index.html");
  assert.equal(entries["index.html"], big);
  assert.equal(entries["assets/a.txt"], "abc");
  assert.equal(crc32(Buffer.from("123456789")), 0xcbf43926);
});

test("CLI: recipe, recipes, troubleshoot and --version", () => {
  const run = (...a) => spawnSync(process.execPath, [BIN, ...a], { encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  assert.match(run("recipe", "godot").stdout, /# Godot Engine/);
  assert.match(run("recipes").stdout, /interactive-fiction/);
  assert.match(run("troubleshoot").stdout, /SharedArrayBuffer/);
  assert.match(run("--version").stdout, /^\d+\.\d+\.\d+/);
  assert.equal(run("recipe", "nope-nothing").status, 1);
});

test("MCP server: initialize, tools/list, tools/call, errors", async () => {
  const proj = write(tmp(), { "project.godot": "[application]" });
  const child = spawn(process.execPath, [BIN, "mcp"], { stdio: ["pipe", "pipe", "inherit"] });
  const waiters = new Map();
  let buf = "";
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf(NL)) >= 0) {
      const msg = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
      waiters.get(msg.id)?.(msg);
    }
  });
  const call = (id, method, params) => new Promise((ok) => {
    waiters.set(id, ok);
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + NL);
  });
  const init = await call(1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } });
  assert.equal(init.result.serverInfo.name, "port-browser-anything");
  assert.equal(init.result.protocolVersion, "2025-06-18");
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + NL);
  const names = (await call(2, "tools/list", {})).result.tools.map((t) => t.name);
  for (const n of ["get_workflow", "detect_project", "get_recipe", "check_build", "wrap_build", "serve_build", "zip_build", "write_deploy_workflow"]) assert.ok(names.includes(n), n);
  const det = await call(3, "tools/call", { name: "detect_project", arguments: { folder: proj } });
  assert.match(det.result.content[0].text, /"id": "godot"/);
  const bad = await call(4, "tools/call", { name: "get_recipe", arguments: { name: "zzz-none" } });
  assert.equal(bad.result.isError, true);
  assert.equal((await call(5, "nope/method", {})).error.code, -32601);
  child.kill();
});
