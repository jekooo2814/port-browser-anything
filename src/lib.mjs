// Shared helpers used by the CLI (bin/pba.mjs) and the MCP server (src/mcp.mjs).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PKG_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SKILL_DIR = path.join(PKG_ROOT, "skills", "port-browser-anything");
export const RECIPES_DIR = path.join(SKILL_DIR, "recipes");
export const REPO = "https://github.com/jekooo2814/port-browser-anything";
export const VERSION = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "package.json"), "utf8")).version;

export const recipeUrl = (r) => `${REPO}/blob/main/skills/port-browser-anything/recipes/${r}.md`;

/** [{ id, title }] for every recipe file. */
export function listRecipes() {
  return fs.readdirSync(RECIPES_DIR).filter((f) => f.endsWith(".md")).sort().map((f) => ({
    id: f.replace(/\.md$/, ""),
    title: (fs.readFileSync(path.join(RECIPES_DIR, f), "utf8").match(/^#\s+(.+)$/m) || [, f])[1],
  }));
}

/** Markdown of one recipe (fuzzy: "Godot", "godot.md", "rpg" all work). */
export function getRecipe(name) {
  const want = String(name || "").toLowerCase().replace(/\.md$/, "").trim();
  const all = listRecipes();
  const hit = all.find((r) => r.id === want) || all.find((r) => r.id.includes(want) || r.title.toLowerCase().includes(want));
  if (!hit) throw new Error(`No recipe "${name}". Available: ${all.map((r) => r.id).join(", ")}`);
  return { id: hit.id, markdown: fs.readFileSync(path.join(RECIPES_DIR, `${hit.id}.md`), "utf8") };
}

export function getWorkflow() {
  return fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
}

export function getTroubleshooting() {
  return fs.readFileSync(path.join(SKILL_DIR, "troubleshooting.md"), "utf8");
}

const TARGETS = {
  pages: "publish it to GitHub Pages (`npx port-browser-anything deploy web-build`)",
  itch: "prepare the itch.io upload (`npx port-browser-anything zip web-build`)",
  local: "stop there: I only want to play it locally",
};

/** Ready-to-paste prompt for any AI agent. */
export function promptFor(res, target = "pages") {
  const top = res.matches[0];
  const what = top
    ? `It looks like a ${top.name}${res.version ? ` (${res.version})` : ""} project (recipe: skills/port-browser-anything/recipes/${top.recipe}.md).`
    : "I am not sure which engine or language it uses: inspect it first.";
  const lines = [
    `Port this project so it runs in a web browser, using port-browser-anything (${REPO}).`,
    what,
  ];
  if (res.blockers?.length) lines.push(`Things that may need work on the web: ${res.blockers.join("; ")}.`);
  lines.push(
    `Follow skills/port-browser-anything/SKILL.md from that repo step by step (run \`npx port-browser-anything recipe ${top ? top.recipe : "<name>"}\` to read the recipe): work on a copy, analyse, pick the cheapest strategy, build the web version into a "web-build" folder, run \`npx port-browser-anything check web-build\` until it reports no errors, test it with \`npx port-browser-anything serve web-build\`, then ${TARGETS[target] || TARGETS.pages}.`,
    `I have no programming experience: explain each step in simple words, do the work for me, and only ask me when you need me to click something or decide.`,
  );
  return lines.join("\n");
}

/** Write the GitHub Pages workflow into `projectDir`. */
export function writeDeployWorkflow(buildDir = "web-build", projectDir = ".") {
  const dir = buildDir.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "");
  const wf = path.join(projectDir, ".github", "workflows", "deploy-web.yml");
  fs.mkdirSync(path.dirname(wf), { recursive: true });
  const tpl = fs.readFileSync(path.join(PKG_ROOT, "templates", "deploy-github-pages.yml"), "utf8");
  fs.writeFileSync(wf, tpl.replace("__BUILD_DIR__", dir));
  return { workflow: wf, buildDir: dir };
}
