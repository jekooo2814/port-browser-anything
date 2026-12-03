// Minimal MCP (Model Context Protocol) server over stdio, zero dependencies.
// Lets any MCP client (Claude Desktop, Claude Code, Cursor, VS Code, Windsurf, Zed, Gemini CLI, Codex…)
// call the port-browser-anything helpers as tools:  npx -y port-browser-anything mcp
import path from "node:path";
import readline from "node:readline";
import { detect } from "./detect.mjs";
import { toolsFor } from "./tools.mjs";
import { check } from "./check.mjs";
import { wrap } from "./wrap.mjs";
import { serve } from "./serve.mjs";
import { zipDir } from "./zip.mjs";
import { VERSION, listRecipes, getRecipe, getWorkflow, getTroubleshooting, promptFor, writeDeployWorkflow } from "./lib.mjs";

const str = (description) => ({ type: "string", description });
const obj = (properties, required = []) => ({ type: "object", properties, required, additionalProperties: false });
const FOLDER = str("Absolute path of the folder (relative paths resolve against the server's working directory).");
const BUILD = str("Absolute path of the web build folder (the one with index.html). Default: web-build");

const servers = new Map();

export const TOOLS = [
  {
    name: "get_workflow",
    description: "Read FIRST. The step-by-step workflow (SKILL.md) to port any game or app to the web browser, test it and publish it.",
    inputSchema: obj({}),
    run: () => getWorkflow(),
  },
  {
    name: "detect_project",
    description: "Detect the engine/language of a project (Godot, Unity, pygame, C/C++, Rust, RPG Maker, Flash, DOS…), its version, likely web blockers and the recipe to follow.",
    inputSchema: obj({ folder: FOLDER }, ["folder"]),
    run: ({ folder }) => detect(folder),
  },
  {
    name: "get_recipe",
    description: "Read the porting recipe for an engine/language (e.g. godot, unity, pygame, c-cpp, rust, rpgmaker, flash, dos). Use list_recipes to see all.",
    inputSchema: obj({ name: str("Recipe id, e.g. 'godot'") }, ["name"]),
    run: ({ name }) => getRecipe(name).markdown,
  },
  {
    name: "list_recipes",
    description: "List every porting recipe (id and title).",
    inputSchema: obj({}),
    run: () => listRecipes(),
  },
  {
    name: "get_troubleshooting",
    description: "Browser console errors and symptoms (black screen, 404 .wasm, SharedArrayBuffer, no sound, CORS…) with their fixes.",
    inputSchema: obj({}),
    run: () => getTroubleshooting(),
  },
  {
    name: "check_tools",
    description: "Which command-line tools the recipe needs and which are missing on this machine (with install links).",
    inputSchema: obj({ folder: FOLDER, recipe: str("Optional recipe id; default: detected") }),
    run: ({ folder = ".", recipe }) => {
      const r = recipe || detect(folder).matches[0]?.recipe || "web-already";
      return { recipe: r, tools: toolsFor(r) };
    },
  },
  {
    name: "check_build",
    description: "Audit a web build: missing index.html, wrong-case paths, absolute URLs, missing files, size and file-count limits, .br/.gz, threads without cross-origin isolation, mixed content. Fix every error before publishing.",
    inputSchema: obj({ folder: BUILD }),
    run: ({ folder = "web-build" }) => check(folder),
  },
  {
    name: "wrap_build",
    description: "Make a web build publish-ready: cross-origin isolation service worker (threads on GitHub Pages/itch.io), audio unlock on first click, PWA manifest, mobile viewport, optional fullscreen button and on-screen touch controls.",
    inputSchema: obj({
      folder: BUILD,
      name: str("Game name for the manifest"),
      touch: str("Optional comma-separated KeyboardEvent.code list for touch buttons, e.g. 'ArrowLeft,ArrowRight,Space'"),
      fullscreen: { type: "boolean", description: "Add a fullscreen button" },
      isolate: { type: "boolean", description: "Add the cross-origin isolation service worker (default true)" },
    }),
    run: ({ folder = "web-build", name, touch, fullscreen, isolate = true }) =>
      wrap(folder, { name: name || path.basename(path.resolve(folder)), touch, fullscreen, isolate }),
  },
  {
    name: "serve_build",
    description: "Start (or reuse) a local test server for a web build with the right headers (wasm MIME, COOP/COEP, .br/.gz). Returns the URL to open in a browser.",
    inputSchema: obj({ folder: BUILD, port: { type: "number", description: "Default 8080 (next free port if busy)" } }),
    run: async ({ folder = "web-build", port = 8080 }) => {
      const key = path.resolve(folder);
      if (!servers.has(key)) servers.set(key, await serve(folder, { port, log: () => {}, fallback: true }));
      return { url: `http://localhost:${servers.get(key).address().port}/`, folder: key };
    },
  },
  {
    name: "zip_build",
    description: "Zip the contents of a web build (index.html at the zip root) for itch.io / Newgrounds / Game Jolt.",
    inputSchema: obj({ folder: BUILD, out: str("Output zip path. Default: <folder>.zip next to the folder") }),
    run: ({ folder = "web-build", out }) => zipDir(folder, out || `${path.resolve(folder)}.zip`),
  },
  {
    name: "write_deploy_workflow",
    description: "Write .github/workflows/deploy-web.yml into the project so every push publishes the build to GitHub Pages.",
    inputSchema: obj({ project: FOLDER, build: str("Build folder relative to the project. Default: web-build") }, ["project"]),
    run: ({ project, build = "web-build" }) => ({
      ...writeDeployWorkflow(build, project),
      next: "Push the repo, then GitHub → Settings → Pages → Source: GitHub Actions. URL: https://<user>.github.io/<repo>/",
    }),
  },
  {
    name: "make_prompt",
    description: "Write a plain-language porting prompt for a project (to hand to another agent or to the user).",
    inputSchema: obj({ folder: FOLDER, target: { type: "string", enum: ["pages", "itch", "local"] } }, ["folder"]),
    run: ({ folder, target }) => promptFor(detect(folder), target),
  },
];

async function handle(msg) {
  const { id, method, params = {} } = msg;
  switch (method) {
    case "initialize":
      return {
        protocolVersion: params.protocolVersion || "2025-06-18",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "port-browser-anything", title: "Port Browser Anything", version: VERSION },
        instructions: "Tools to port any game or app to the web browser. Call get_workflow first and follow it; call detect_project on the user's folder, then get_recipe.",
      };
    case "ping": return {};
    case "tools/list":
      return { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) };
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === params.name);
      if (!tool) throw Object.assign(new Error(`Unknown tool: ${params.name}`), { code: -32602 });
      try {
        const out = await tool.run(params.arguments || {});
        return { content: [{ type: "text", text: typeof out === "string" ? out : JSON.stringify(out, null, 2) }] };
      } catch (e) {
        return { content: [{ type: "text", text: `Error: ${e.message}` }], isError: true };
      }
    }
    default:
      if (id === undefined) return undefined; // notification
      throw Object.assign(new Error(`Method not found: ${method}`), { code: -32601 });
  }
}

export function startMcp({ input = process.stdin, output = process.stdout } = {}) {
  const send = (o) => output.write(JSON.stringify(o) + "\n");
  const rl = readline.createInterface({ input, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); } catch { send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); return; }
    if (msg.id === undefined || msg.method === undefined) { await handle(msg).catch(() => {}); return; } // notifications / responses
    try {
      const result = await handle(msg);
      send({ jsonrpc: "2.0", id: msg.id, result });
    } catch (e) {
      send({ jsonrpc: "2.0", id: msg.id, error: { code: e.code || -32603, message: e.message } });
    }
  });
  rl.on("close", () => { for (const s of servers.values()) s.close(); });
  return rl;
}
