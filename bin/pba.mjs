#!/usr/bin/env node
// port-browser-anything CLI — `pba` for short.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { detect } from "../src/detect.mjs";
import { toolsFor } from "../src/tools.mjs";
import { serve } from "../src/serve.mjs";
import { check } from "../src/check.mjs";
import { wrap } from "../src/wrap.mjs";
import { zipDir } from "../src/zip.mjs";
import { startMcp } from "../src/mcp.mjs";
import { SKILL_DIR, REPO, VERSION, recipeUrl, listRecipes, getRecipe, getTroubleshooting, promptFor, writeDeployWorkflow } from "../src/lib.mjs";

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const bold = c(1), dim = c(2), red = c(31), green = c(32), yellow = c(33), cyan = c(36);

// ---------- tiny arg parser ----------
const argv = process.argv.slice(2);
const GLOBAL = new Set(["--version", "-v", "--help", "-h"]);
const cmd = argv[0] && (!argv[0].startsWith("-") || GLOBAL.has(argv[0])) ? argv.shift() : "help";
const flags = {};
const pos = [];
const BOOL = new Set(["json", "open", "project", "fullscreen", "no-isolate", "no-audio", "help"]);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith("--")) {
    const [k, v] = a.slice(2).split("=");
    if (v !== undefined) flags[k] = v;
    else if (!BOOL.has(k) && argv[i + 1] && !argv[i + 1].startsWith("-")) flags[k] = argv[++i];
    else flags[k] = true;
  } else pos.push(a);
}

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const MCP_CMD = "npx -y port-browser-anything mcp";

function printDetect(res) {
  if (!res.matches.length) {
    console.log(yellow("I could not recognise this project."));
    console.log(`Tell your AI agent what it is (engine, language) and point it at ${cyan(REPO)}.`);
    return;
  }
  const top = res.matches[0];
  console.log(`${bold("Project:")}    ${res.root}  ${dim(`(${res.stats.files} files, ${res.stats.sizeMB} MB)`)}`);
  console.log(`${bold("Looks like:")} ${green(top.name)}${res.version ? dim(`  ${res.version}`) : ""}`);
  console.log(`${bold("Difficulty:")} ${stars(top.difficulty)}  ${dim("(1 = one click, 5 = research project)")}`);
  console.log(`${bold("Recipe:")}     ${top.recipe}  ${dim(recipeUrl(top.recipe))}`);
  const others = res.matches.slice(1, 4);
  if (others.length) console.log(dim(`Also matched: ${others.map((m) => m.name).join(", ")}`));
  if (res.blockers?.length) {
    console.log(`${bold("Watch out:")}`);
    for (const b of res.blockers) console.log(`  ${yellow("!")} ${b}`);
  }
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

function openBrowser(url) {
  const [bin, args] = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]]
    : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  try { spawn(bin, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref(); } catch { /* no browser: fine */ }
}

// ---------- commands ----------
const commands = {
  async help() {
    console.log(`${bold("port-browser-anything")} ${dim("v" + VERSION)} — bring any game or app to the browser.

${bold("Usage:")} pba <command> [folder] [options]      ${dim("(pba = npx port-browser-anything)")}

${bold("Start here")}
  go [folder]             Detect the project, check your tools and print the prompt for your AI agent
  setup                   Install the skill for Claude Code / Codex (+ --project: AGENTS.md, GEMINI.md, Cursor, Copilot)
  mcp                     Run as an MCP server (Claude Desktop, Cursor, VS Code, Windsurf, Gemini CLI…)

${bold("Understand the project")}
  detect [folder]         Engine / language, version, web blockers, recipe (--json)
  doctor [folder]         Which tools do I need, and which are missing? (--recipe <id>)
  recipes                 List every porting recipe
  recipe <name>           Print one recipe (e.g. pba recipe godot)
  prompt [folder]         Ready-to-paste prompt for any AI agent (--target pages|itch|local)

${bold("Web build helpers")}
  check <build>           Find what breaks web builds (case, paths, size, threads, mixed content…) (--json)
  wrap <build>            Publish-ready: threads fix, audio unlock, PWA (--fullscreen, --touch "ArrowLeft,Space", --no-isolate, --no-audio)
  serve <build>           Local test server with the right headers (--port 8080, --open, --no-isolate)
  zip <build>             Zip for itch.io / Newgrounds / Game Jolt, index.html at the root (--out game.zip)
  deploy <build>          Add a GitHub Actions workflow that publishes the build to GitHub Pages
  troubleshoot            Common browser errors and how to fix them

Docs: ${REPO}`);
  },

  async version() { console.log(VERSION); },

  async detect() {
    const res = detect(pos[0] || ".");
    if (flags.json) return console.log(JSON.stringify(res, null, 2));
    printDetect(res);
  },

  async doctor() {
    const res = detect(pos[0] || ".");
    const recipe = flags.recipe || res.matches[0]?.recipe || "web-already";
    console.log(`${bold("Tools for recipe")} ${cyan(recipe)}:`);
    let missing = 0;
    for (const t of toolsFor(recipe)) {
      if (t.ok) console.log(`  ${green("✔")} ${t.name.padEnd(13)} ${dim(t.version)}`);
      else { missing++; console.log(`  ${red("✘")} ${t.name.padEnd(13)} ${t.why}\n      ${dim("install:")} ${t.install}`); }
    }
    console.log(missing ? yellow(`\n${missing} missing. Your AI agent can install them for you, or follow the links.`) : green("\nAll set."));
    if (missing) process.exitCode = 1;
  },

  async prompt() {
    console.log(promptFor(detect(pos[0] || "."), flags.target));
  },

  async go() {
    const res = detect(pos[0] || ".");
    printDetect(res);
    console.log();
    await commands.doctor();
    process.exitCode = 0;
    console.log(`\n${bold("Next:")} open your AI coding agent (Claude Code, Codex, Cursor, Gemini CLI, Copilot…) in this folder and paste:\n`);
    console.log(cyan(promptFor(res, flags.target)));
  },

  async recipes() {
    for (const r of listRecipes()) console.log(`  ${cyan(r.id.padEnd(20))} ${r.title}`);
    console.log(dim(`\nRead one with: pba recipe <name>`));
  },

  async recipe() {
    if (!pos[0]) throw new Error("Which one? e.g. `pba recipe godot` (see `pba recipes`).");
    console.log(getRecipe(pos[0]).markdown);
  },

  async troubleshoot() { console.log(getTroubleshooting()); },

  async check() {
    const dir = pos[0] || "web-build";
    const r = check(dir);
    if (flags.json) { console.log(JSON.stringify(r, null, 2)); if (r.issues.some((i) => i.level === "error")) process.exitCode = 1; return; }
    const icon = { error: red("✘ error"), warn: yellow("! warn "), info: dim("· info ") };
    console.log(`${bold("Checking")} ${r.root} ${dim(r.files !== undefined ? `(${r.files} files, ${r.totalMB} MB)` : "")}`);
    for (const i of r.issues) console.log(`  ${icon[i.level]}  ${i.msg}\n           ${dim("fix: " + i.fix)}`);
    const errors = r.issues.filter((i) => i.level === "error").length;
    console.log(errors ? red(`\n${errors} error(s). Fix them before publishing.`) : green(`\nNo blocking problems found.`) + dim(" Now test it in a real browser: pba serve " + dir));
    if (errors) process.exitCode = 1;
  },

  async wrap() {
    const dir = pos[0] || "web-build";
    const done = wrap(dir, {
      name: flags.name || path.basename(path.resolve(dir)),
      touch: flags.touch === true ? "ArrowLeft,ArrowRight,ArrowUp,ArrowDown,Space,Enter" : flags.touch,
      fullscreen: !!flags.fullscreen, isolate: !flags["no-isolate"], audio: !flags["no-audio"],
    });
    if (!done.length) console.log(dim("Nothing to do: the build is already wrapped."));
    for (const d of done) console.log(`  ${green("✔")} ${d}`);
  },

  async serve() {
    const dir = pos[0] || (fs.existsSync("web-build") ? "web-build" : ".");
    const server = await serve(dir, { port: Number(flags.port || 8080), isolate: !flags["no-isolate"], log: (s) => console.log(dim(s)), fallback: !flags.port });
    const url = `http://localhost:${server.address().port}/`;
    console.log(`${green("Serving")} ${path.resolve(dir)}\n  → ${bold(cyan(url))}\n${dim("Open it in Chrome/Edge or Firefox, press F12 → Console to see errors. Ctrl+C to stop.")}`);
    if (flags.open) openBrowser(url);
  },

  async zip() {
    const dir = pos[0] || "web-build";
    const r0 = check(dir);
    const errors = r0.issues.filter((i) => i.level === "error");
    if (errors.length) { for (const e of errors) console.log(`  ${red("✘")} ${e.msg}`); throw new Error("Fix the errors above first (pba check)."); }
    const out = flags.out || `${path.resolve(dir)}.zip`;
    const r = zipDir(dir, out);
    console.log(`${green("✔")} ${r.out} ${dim(`(${r.files} files, ${(r.bytes / 1048576).toFixed(1)} MB)`)}
${bold("itch.io:")} Create new project → Kind of project: ${bold("HTML")} → upload the zip → tick
  "This file will be played in the browser". Set the viewport size of your game${r0.needsIsolation ? `, and in Embed options tick ${bold("SharedArrayBuffer support")}` : ""}.`);
    if (r.files > 1000) console.log(yellow("  ! more than 1000 files: itch.io will refuse it. Pack assets into fewer files."));
  },

  async deploy() {
    const { workflow, buildDir } = writeDeployWorkflow(pos[0] || "web-build", ".");
    console.log(`${green("✔")} wrote ${workflow} (publishes "${buildDir}")
${bold("Then:")}
  1. Push this project to GitHub (the ${buildDir} folder must be committed, or built by the workflow).
  2. On GitHub: Settings → Pages → Source → "GitHub Actions".
  3. Wait ~1 minute: your game is at https://<your-user>.github.io/<your-repo>/`);
  },

  async mcp() { startMcp(); },

  async setup() {
    const home = os.homedir();
    const targets = [
      [path.join(home, ".claude", "skills", "port-browser-anything"), "Claude Code"],
      [path.join(home, ".codex", "skills", "port-browser-anything"), "Codex"],
    ];
    for (const [dst, who] of targets) {
      copyDir(SKILL_DIR, dst);
      console.log(`  ${green("✔")} ${who}: ${dst}`);
    }
    if (flags.project) {
      const pointer = `# Porting to the browser\n\nWhen asked to port this project to the web/browser, follow the port-browser-anything skill:\n${REPO}/blob/main/skills/port-browser-anything/SKILL.md\n(also installed locally in ~/.claude/skills/port-browser-anything/SKILL.md).\nUse \`npx port-browser-anything <detect|recipe|check|serve|wrap|zip|deploy>\` for the helper commands.\n`;
      const files = {
        "AGENTS.md": pointer, "GEMINI.md": pointer,
        ".github/copilot-instructions.md": pointer,
        ".cursor/rules/port-browser-anything.mdc": `---\ndescription: Port this project to run in a web browser\nalwaysApply: false\n---\n${pointer}`,
        ".windsurf/rules/port-browser-anything.md": pointer,
      };
      for (const [f, body] of Object.entries(files)) {
        if (fs.existsSync(f)) { console.log(`  ${yellow("!")} ${f} exists, left untouched (add the line yourself)`); continue; }
        fs.mkdirSync(path.dirname(f) || ".", { recursive: true });
        fs.writeFileSync(f, body);
        console.log(`  ${green("✔")} ${f}`);
      }
    }
    console.log(`
${bold("Optional — MCP server")} (gives any MCP app the tools detect/check/wrap/serve/zip/deploy):
  Claude Code:   ${cyan(`claude mcp add port-browser-anything -- ${MCP_CMD}`)}
  Codex:         ${cyan(`codex mcp add port-browser-anything -- ${MCP_CMD}`)}
  Gemini CLI:    ${cyan(`gemini mcp add port-browser-anything ${MCP_CMD}`)}
  JSON config (Claude Desktop, Cursor, Windsurf, VS Code "servers"):
  ${dim(`{ "mcpServers": { "port-browser-anything": { "command": "npx", "args": ["-y", "port-browser-anything", "mcp"] } } }`)}

Done. Open your agent and say: ${cyan('"Port this to the browser with port-browser-anything"')}`);
  },
};
commands["--help"] = commands.help; commands["-h"] = commands.help; commands["--version"] = commands.version; commands["-v"] = commands.version;
commands.troubleshooting = commands.troubleshoot;

const run = commands[cmd];
if (!run) { console.error(red(`Unknown command "${cmd}".`)); await commands.help(); process.exit(2); }
try { await run(); } catch (e) { console.error(red(`Error: ${e.message}`)); process.exit(1); }
