#!/usr/bin/env node
// port-browser-anything CLI — `pba` for short.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { detect } from "../src/detect.mjs";
import { toolsFor } from "../src/tools.mjs";
import { serve } from "../src/serve.mjs";
import { check } from "../src/check.mjs";
import { wrap } from "../src/wrap.mjs";

const PKG_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PKG_ROOT, "skills", "port-browser-anything");
const REPO = "https://github.com/jekooo2814/port-browser-anything";
const VERSION = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "package.json"), "utf8")).version;

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const bold = c(1), dim = c(2), red = c(31), green = c(32), yellow = c(33), cyan = c(36);

// ---------- tiny arg parser ----------
const argv = process.argv.slice(2);
const cmd = argv[0] && !argv[0].startsWith("-") ? argv.shift() : "help";
const flags = {};
const pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith("--")) {
    const [k, v] = a.slice(2).split("=");
    if (v !== undefined) flags[k] = v;
    else if (argv[i + 1] && !argv[i + 1].startsWith("-")) flags[k] = argv[++i];
    else flags[k] = true;
  } else pos.push(a);
}

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const recipePath = (r) => path.join(SKILL_DIR, "recipes", `${r}.md`);
const recipeUrl = (r) => `${REPO}/blob/main/skills/port-browser-anything/recipes/${r}.md`;

function printDetect(res) {
  if (!res.matches.length) {
    console.log(yellow("I could not recognise this project."));
    console.log(`Tell your AI agent what it is (engine, language) and point it at ${cyan(REPO)}.`);
    return;
  }
  const top = res.matches[0];
  console.log(`${bold("Project:")}    ${res.root}  ${dim(`(${res.stats.files} files, ${res.stats.sizeMB} MB)`)}`);
  console.log(`${bold("Looks like:")} ${green(top.name)}`);
  console.log(`${bold("Difficulty:")} ${stars(top.difficulty)}  ${dim("(1 = one click, 5 = research project)")}`);
  console.log(`${bold("Recipe:")}     ${recipeUrl(top.recipe)}`);
  const others = res.matches.slice(1, 4);
  if (others.length) console.log(dim(`Also matched: ${others.map((m) => m.name).join(", ")}`));
}

function promptFor(res, target) {
  const top = res.matches[0];
  const what = top ? `It looks like a ${top.name} project (recipe: skills/port-browser-anything/recipes/${top.recipe}.md).` : "I am not sure which engine or language it uses.";
  return [
    `Port this project so it runs in a web browser, using port-browser-anything (${REPO}).`,
    `${what}`,
    `If \`pba\` is not installed, clone that repo into my home folder (not into this project) and run \`npm install -g <that folder>\`.`,
    `Follow skills/port-browser-anything/SKILL.md from that repo step by step: analyse, pick the strategy, build the web version into a "web-build" folder, run \`pba check web-build\` until it reports no errors, test it with \`pba serve web-build\`, then ${target === "itch" ? "prepare a zip for itch.io" : "publish it to GitHub Pages"}.`,
    `I have no programming experience: explain each step in simple words, do the work for me, and only ask me when you need me to click something or decide.`,
  ].join("\n");
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

// ---------- commands ----------
const commands = {
  async help() {
    console.log(`${bold("port-browser-anything")} ${dim("v" + VERSION)} — bring any game or app to the browser.

${bold("Usage:")} pba <command> [folder] [options]

${bold("Start here")}
  go [folder]             Detect the project, check your tools and print the prompt for your AI agent
  setup                   Install the skill for Claude Code / Codex (+ --project for Cursor, Gemini, AGENTS.md)

${bold("Steps")}
  detect [folder]         What engine / language is this? (--json)
  doctor [folder]         Which tools do I need, and which are missing?
  prompt [folder]         Print a ready-to-paste prompt for any AI agent (--target itch)
  recipes                 List every porting recipe

${bold("Web build helpers")}
  check <build>           Find the problems that break web builds (case, paths, size, threads…)
  wrap <build>            Make a build publish-ready (threads fix, PWA, --touch "ArrowLeft,ArrowRight,Space")
  serve <build>           Local test server with the right headers (--port 8080, --no-isolate)
  deploy <build>          Add a GitHub Actions workflow that publishes the build to GitHub Pages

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
    console.log(`\n${bold("Next:")} open your AI coding agent (Claude Code, Codex, Cursor, Gemini CLI…) in this folder and paste:\n`);
    console.log(cyan(promptFor(res, flags.target)));
  },

  async recipes() {
    const dir = path.join(SKILL_DIR, "recipes");
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
      const title = (fs.readFileSync(path.join(dir, f), "utf8").match(/^#\s+(.+)$/m) || [, f])[1];
      console.log(`  ${cyan(f.replace(/\.md$/, "").padEnd(14))} ${title}`);
    }
  },

  async check() {
    const dir = pos[0] || "web-build";
    const r = check(dir);
    const icon = { error: red("✘ error"), warn: yellow("! warn "), info: dim("· info ") };
    console.log(`${bold("Checking")} ${r.root} ${dim(r.files !== undefined ? `(${r.files} files, ${r.totalMB} MB)` : "")}`);
    for (const i of r.issues) console.log(`  ${icon[i.level]}  ${i.msg}\n           ${dim("fix: " + i.fix)}`);
    const errors = r.issues.filter((i) => i.level === "error").length;
    console.log(errors ? red(`\n${errors} error(s). Fix them before publishing.`) : green(`\nNo blocking problems found.`));
    if (flags.json) console.log(JSON.stringify(r, null, 2));
    if (errors) process.exitCode = 1;
  },

  async wrap() {
    const dir = pos[0] || "web-build";
    const done = wrap(dir, { name: flags.name || path.basename(path.resolve(dir)), touch: flags.touch === true ? "ArrowLeft,ArrowRight,ArrowUp,ArrowDown,Space,Enter" : flags.touch, isolate: !flags["no-isolate"] });
    if (!done.length) console.log(dim("Nothing to do: the build is already wrapped."));
    for (const d of done) console.log(`  ${green("✔")} ${d}`);
  },

  async serve() {
    const dir = pos[0] || (fs.existsSync("web-build") ? "web-build" : ".");
    const port = Number(flags.port || 8080);
    await serve(dir, { port, isolate: !flags["no-isolate"], log: (s) => console.log(dim(s)) });
    console.log(`${green("Serving")} ${path.resolve(dir)}\n  → ${bold(cyan(`http://localhost:${port}/`))}\n${dim("Press Ctrl+C to stop.")}`);
  },

  async deploy() {
    const dir = (pos[0] || "web-build").replace(/\\/g, "/").replace(/^\.\//, "");
    const wf = path.join(".github", "workflows", "deploy-web.yml");
    fs.mkdirSync(path.dirname(wf), { recursive: true });
    const tpl = fs.readFileSync(path.join(PKG_ROOT, "templates", "deploy-github-pages.yml"), "utf8");
    fs.writeFileSync(wf, tpl.replace("__BUILD_DIR__", dir));
    console.log(`${green("✔")} wrote ${wf} (publishes "${dir}")
${bold("Then:")}
  1. Push this project to GitHub.
  2. On GitHub: Settings → Pages → Source → "GitHub Actions".
  3. Wait ~1 minute: your game is at https://<your-user>.github.io/<your-repo>/`);
  },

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
      const pointer = `# Porting to the browser\n\nWhen asked to port this project to the web/browser, follow the port-browser-anything skill:\n${REPO}/blob/main/skills/port-browser-anything/SKILL.md\n(also installed locally in ~/.claude/skills/port-browser-anything/SKILL.md).\nUse the \`pba\` CLI (\`pba detect|check|serve|wrap|deploy\`) for the helper commands; install: clone the repo and \`npm install -g <clone>\`.\n`;
      const files = { "AGENTS.md": pointer, "GEMINI.md": pointer, ".cursor/rules/port-browser-anything.mdc": `---\ndescription: Port this project to run in a web browser\nalwaysApply: false\n---\n${pointer}` };
      for (const [f, body] of Object.entries(files)) {
        if (fs.existsSync(f)) { console.log(`  ${yellow("!")} ${f} exists, left untouched (add the line yourself)`); continue; }
        fs.mkdirSync(path.dirname(f) || ".", { recursive: true });
        fs.writeFileSync(f, body);
        console.log(`  ${green("✔")} ${f}`);
      }
    }
    console.log(`\nDone. Open your agent and say: ${cyan('"Port this to the browser with port-browser-anything"')}`);
  },
};
commands["--help"] = commands.help; commands["-h"] = commands.help; commands["--version"] = commands.version;

const run = commands[cmd];
if (!run) { console.error(red(`Unknown command "${cmd}".`)); await commands.help(); process.exit(2); }
try { await run(); } catch (e) { console.error(red(`Error: ${e.message}`)); process.exit(1); }
