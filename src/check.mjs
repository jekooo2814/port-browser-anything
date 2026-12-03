// Audit a web build folder for the problems that break browser ports most often.
import fs from "node:fs";
import path from "node:path";
import { listFiles } from "./detect.mjs";

const MB = 1024 * 1024;
const ASSET_EXT = "png|jpe?g|gif|webp|avif|svg|bmp|mp3|ogg|opus|wav|m4a|flac|mp4|webm|json|xml|txt|csv|ttf|otf|woff2?|fnt|atlas|wasm|data|pck|bin|glb|gltf|tmx|tsx|ldtk|js|css|html";
const STRING_ASSET = new RegExp(`["'\`]([\\w./ -]+\\.(?:${ASSET_EXT}))["'\`]`, "gi");

export function check(dir) {
  const root = path.resolve(dir);
  const issues = [];
  const add = (level, msg, fix) => issues.push({ level, msg, fix });

  if (!fs.existsSync(root)) { add("error", `Folder not found: ${root}`, "Pass the folder that contains your exported index.html."); return { root, issues }; }
  const files = listFiles(root, { maxDepth: 16, maxFiles: 50000 });
  if (!files.length) { add("error", "The build folder is empty.", "Export / build your project for the Web into this folder first."); return { root, issues, files: 0, totalMB: 0 }; }
  const fileSet = new Set(files);
  const lowerMap = new Map(files.map((f) => [f.toLowerCase(), f]));
  const caseReported = new Set();

  // 1. Entry point
  if (!fileSet.has("index.html")) {
    const other = files.find((f) => f.endsWith(".html"));
    add("error", "No index.html at the root of the build.",
      other ? `Rename "${other}" to index.html, or move the folder that contains it up (hosts like GitHub Pages and itch.io open index.html).` : "Export / build your project for the Web first.");
  }

  // 2. Sizes, counts, names
  let total = 0;
  for (const f of files) {
    const s = fs.statSync(path.join(root, f)).size;
    total += s;
    if (s > 100 * MB) add("error", `${f} is ${(s / MB).toFixed(0)} MB. GitHub rejects files over 100 MB (itch.io: 200 MB).`, "Compress assets, split the data pack, or host the big file elsewhere (Cloudflare R2, itch.io).");
    else if (s > 50 * MB) add("warn", `${f} is ${(s / MB).toFixed(0)} MB. Big downloads make players leave.`, "Compress textures/audio (webp, ogg) and strip unused assets.");
  }
  if (files.length > 1000) add("warn", `${files.length} files. itch.io refuses HTML5 zips with more than 1000 files.`, "Pack assets into an archive / data file (most engines have an option), or publish on GitHub Pages.");
  if (total > 500 * MB) add("warn", `The build is ${(total / MB).toFixed(0)} MB. itch.io allows 500 MB for HTML5 games; GitHub Pages sites should stay under 1 GB.`, "Compress textures/audio, remove unused assets, lower video quality.");
  const oddNames = files.filter((f) => /[^\x21-\x7e]|\s/.test(f) && !/\.(md|txt)$/i.test(f));
  if (oddNames.length) add("warn", `${oddNames.length} file name(s) with spaces or non-ASCII characters (e.g. "${oddNames[0]}"). Some hosts and zip tools mangle them.`, "Rename them with letters, numbers, - and _ only, and update the references.");

  // 3. Pre-compressed files
  const pre = files.filter((f) => /\.(br|gz)$/.test(f));
  if (pre.length) {
    add("warn", `Pre-compressed files found (${pre.slice(0, 3).join(", ")}${pre.length > 3 ? "…" : ""}). GitHub Pages and many hosts do not send the Content-Encoding header they need.`,
      "Unity: Player Settings → Publishing Settings → enable \"Decompression Fallback\" or set Compression Format to Disabled. Netlify/Cloudflare: add header rules. `pba serve` handles them locally.");
  }

  // 4. HTML references: missing files, wrong case, absolute paths, backslashes, http://
  const checkRef = (from, ref, missingLevel) => {
    if (/^(data:|blob:|mailto:|javascript:|about:|#)/i.test(ref) || ref.includes("${") || ref.includes("{{") || ref.includes("+")) return;
    if (/^file:/i.test(ref)) { add("error", `${from} uses a local file URL "${ref}". It only works on your computer.`, "Copy the file into the build and use a relative path."); return; }
    if (/^http:\/\//i.test(ref)) { add("warn", `${from} loads "${ref}" over http://. Browsers block it on https sites (mixed content).`, "Use https:// or copy the file into the build."); return; }
    if (/^(https?:)?\/\//i.test(ref)) return;
    if (ref.includes("\\")) { add("error", `${from} uses backslashes in "${ref}". Web URLs need forward slashes.`, `Use "${ref.replace(/\\/g, "/")}".`); return; }
    if (ref.startsWith("/")) {
      add("warn", `${from} uses an absolute path "${ref}". It breaks when the game lives in a sub-folder (github.io/your-repo/).`, `Change it to a relative path: "${ref.replace(/^\/+/, "")}".`);
      return;
    }
    const dirOf = path.posix.dirname(from);
    let target = path.posix.normalize(path.posix.join(dirOf === "." ? "" : dirOf, decodeURI(ref).replace(/[?#].*$/, "")));
    if (target.startsWith("../")) return;
    if (target.endsWith("/")) target += "index.html";
    if (fileSet.has(target) || files.some((f) => f.startsWith(target + "/"))) return;
    const ci = lowerMap.get(target.toLowerCase());
    if (ci) {
      if (caseReported.has(target)) return;
      caseReported.add(target);
      add("error", `${from} uses "${ref}" but the file is "${ci}". Works on Windows/macOS, breaks on web hosts (they are case-sensitive).`, "Rename the file or fix the reference so the capitals match exactly.");
    } else if (missingLevel) add(missingLevel, `${from} links "${ref}", which does not exist in the build.`, "Make sure the export copied every asset, or remove the reference.");
  };

  for (const html of files.filter((f) => /\.html?$/i.test(f)).slice(0, 200)) {
    const text = fs.readFileSync(path.join(root, html), "utf8");
    for (const m of text.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) checkRef(html, m[1].trim(), "warn");
  }

  // 5. Asset paths written as strings inside JS/JSON (only wrong capitals are reported: missing ones may be generated at runtime)
  const codeFiles = files.filter((f) => /\.(js|mjs|json)$/i.test(f) && fs.statSync(path.join(root, f)).size < 4 * MB).slice(0, 400);
  for (const f of codeFiles) {
    const text = fs.readFileSync(path.join(root, f), "utf8");
    for (const m of text.matchAll(STRING_ASSET)) {
      const ref = m[1];
      if (ref.startsWith("/") || ref.includes("//") || ref.includes(" ")) continue;
      for (const base of [path.posix.dirname(f), "."]) {
        const target = path.posix.normalize(path.posix.join(base === "." ? "" : base, ref));
        if (fileSet.has(target)) break;
        const ci = lowerMap.get(target.toLowerCase());
        if (ci && !caseReported.has(target)) {
          caseReported.add(target);
          add("error", `${f} loads "${ref}" but the file is "${ci}". It will 404 on a web host (case-sensitive).`, "Rename the file or fix the string so the capitals match.");
          break;
        }
      }
    }
  }

  // 6. Threads / SharedArrayBuffer need cross-origin isolation
  const jsFiles = files.filter((f) => f.endsWith(".js")).slice(0, 80);
  const needsIsolation = jsFiles.some((f) => {
    const t = fs.readFileSync(path.join(root, f), "utf8").slice(0, 3_000_000);
    return /new SharedArrayBuffer|ENVIRONMENT_IS_PTHREAD|USE_PTHREADS\s*=\s*(true|1)|GODOT_THREADS_ENABLED\s*=\s*true|"threads"\s*:\s*true/.test(t);
  });
  const hasCoi = files.some((f) => /coi-serviceworker/.test(f));
  if (needsIsolation && !hasCoi) {
    add("warn", "The build seems to use threads (SharedArrayBuffer). Browsers only allow that with COOP/COEP headers, which GitHub Pages and itch.io (by default) do not send.",
      "Run `pba wrap <folder>` to add a service worker that enables it, or export without threads (Godot 4.3+: untick \"Thread Support\"). On itch.io tick \"SharedArrayBuffer support\".");
  }

  // 7. Leftovers that should not ship
  const dev = files.filter((f) => /\.(pdb|psd|blend|blend1|aseprite|ase|kra|xcf|tmp|bak|log)$/i.test(f) || /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/.test(f));
  if (dev.length) add("info", `${dev.length} development/system file(s), e.g. ${dev.slice(0, 3).join(", ")}.`, "Delete them from the web build to save bandwidth.");
  if (files.some((f) => f.startsWith("node_modules/"))) add("warn", "node_modules/ is inside the build.", "Publish the bundler output (dist/ or build/), not the project folder.");
  if (fileSet.has("index.html") && /<script[^>]+src=["'][^"']*\.(tsx?|jsx)["']/i.test(fs.readFileSync(path.join(root, "index.html"), "utf8")))
    add("error", "index.html loads a .ts/.tsx/.jsx source file. Browsers can't run it directly.", "Run the project's build (`npm run build`) and publish its output folder instead.");

  return { root, issues, files: files.length, totalMB: +(total / MB).toFixed(1), needsIsolation };
}
