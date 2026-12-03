import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { detect } from "../src/detect.mjs";
import { check } from "../src/check.mjs";
import { wrap } from "../src/wrap.mjs";
import { serve } from "../src/serve.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "pba-"));
const write = (root, files) => {
  for (const [f, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), body);
  }
  return root;
};

const cases = [
  ["godot", { "project.godot": "[application]" }],
  ["unity", { "ProjectSettings/ProjectVersion.txt": "m_EditorVersion: 2022.3", "Assets/Main.unity": "" }],
  ["pygame", { "main.py": "import pygame\n" }],
  ["love2d", { "main.lua": "function love.draw() end" }],
  ["rust", { "Cargo.toml": "[package]" }],
  ["cpp", { "CMakeLists.txt": "", "src/main.cpp": "int main(){}" }],
  ["rpgmaker-mvmz", { "js/rpg_core.js": "", "index.html": "<html>" }],
  ["flash", { "game.swf": "" }],
  ["monogame", { "Game.csproj": "<PackageReference Include=\"MonoGame.Framework.DesktopGL\" />" }],
  ["dos", { "GAME.EXE": "", "DATA.DAT": "" }],
  ["twine", { "story.html": "<tw-storydata name='x'>" }],
];

for (const [id, files] of cases) {
  test(`detects ${id}`, () => {
    const res = detect(write(tmp(), files));
    assert.equal(res.matches[0]?.id, id, JSON.stringify(res.matches));
  });
}

test("every detector recipe has a file", async () => {
  const { DETECTORS } = await import("../src/detect.mjs");
  for (const d of DETECTORS) assert.ok(fs.existsSync(new URL(`../skills/port-browser-anything/recipes/${d.recipe}.md`, import.meta.url)), d.recipe);
});

test("check finds missing index, wrong case and absolute paths", () => {
  const r = check(write(tmp(), { "game.html": '<script src="Game.js"></script><img src="/logo.png">', "game.js": "" }));
  const msgs = r.issues.map((i) => i.msg).join("\n");
  assert.match(msgs, /No index.html/);
  assert.match(msgs, /case-sensitive/);
  assert.match(msgs, /absolute path/);
});

test("check flags threads without isolation, wrap fixes it", () => {
  const dir = write(tmp(), { "index.html": "<html><head></head><body><script src='g.js'></script></body></html>", "g.js": "new SharedArrayBuffer(8)" });
  assert.ok(check(dir).issues.some((i) => /SharedArrayBuffer/.test(i.msg)));
  const done = wrap(dir, { name: "T", touch: "ArrowLeft,Space" });
  assert.equal(done.length, 4);
  assert.ok(!check(dir).issues.some((i) => /SharedArrayBuffer/.test(i.msg)));
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  assert.match(html, /<head>\n  <script src="coi-serviceworker.js">/);
  assert.match(html, /data-keys="ArrowLeft,Space"/);
  assert.equal(wrap(dir).length, 0, "wrap is idempotent");
});

test("serve sends wasm MIME, brotli encoding and COOP/COEP", async () => {
  const dir = write(tmp(), { "index.html": "hi", "a.wasm": "x", "b.data.br": "x" });
  const server = await serve(dir, { port: 0, log: () => {} });
  const port = server.address().port;
  const get = (p) => new Promise((ok) => http.get(`http://127.0.0.1:${port}${p}`, (res) => { res.resume(); ok(res); }));
  const w = await get("/a.wasm");
  assert.equal(w.headers["content-type"], "application/wasm");
  assert.equal(w.headers["cross-origin-embedder-policy"], "require-corp");
  const b = await get("/b.data.br");
  assert.equal(b.headers["content-encoding"], "br");
  assert.equal((await get("/../../etc/passwd")).statusCode === 200, false);
  assert.equal((await get("/")).statusCode, 200);
  server.close();
});
