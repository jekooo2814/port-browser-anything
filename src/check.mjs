// Audit a web build folder for the problems that break browser ports most often.
import fs from "node:fs";
import path from "node:path";
import { listFiles } from "./detect.mjs";

const MB = 1024 * 1024;

export function check(dir) {
  const root = path.resolve(dir);
  const issues = [];
  const add = (level, msg, fix) => issues.push({ level, msg, fix });

  if (!fs.existsSync(root)) { add("error", `Folder not found: ${root}`, "Pass the folder that contains your exported index.html."); return { root, issues }; }
  const files = listFiles(root, { maxDepth: 12, maxFiles: 50000 });
  const lowerMap = new Map(files.map((f) => [f.toLowerCase(), f]));

  // 1. Entry point
  if (!files.includes("index.html")) {
    const other = files.find((f) => f.endsWith(".html"));
    add("error", "No index.html at the root of the build.",
      other ? `Rename "${other}" to index.html (hosts like GitHub Pages and itch.io open index.html).` : "Export / build your project for the Web first.");
  }

  // 2. Sizes & counts
  let total = 0;
  for (const f of files) {
    const s = fs.statSync(path.join(root, f)).size;
    total += s;
    if (s > 100 * MB) add("error", `${f} is ${(s / MB).toFixed(0)} MB. GitHub rejects files over 100 MB.`, "Compress assets, split the data pack, or host on itch.io / Cloudflare R2.");
    else if (s > 50 * MB) add("warn", `${f} is ${(s / MB).toFixed(0)} MB. Big downloads make players leave.`, "Compress textures/audio (webp, ogg) and strip unused assets.");
  }
  if (files.length > 1000) add("warn", `${files.length} files. itch.io refuses HTML5 zips with more than 1000 files.`, "Pack assets into an archive / data file (most engines have an option).");

  // 3. Pre-compressed files
  const br = files.filter((f) => f.endsWith(".br"));
  const gz = files.filter((f) => f.endsWith(".gz"));
  if (br.length || gz.length) {
    add("warn", `Pre-compressed files found (${[...br, ...gz].slice(0, 3).join(", ")}…). GitHub Pages and many hosts do not send the Content-Encoding header they need.`,
      "Unity: Player Settings → Publishing Settings → enable \"Decompression Fallback\" or set Compression Format to Disabled. `pba serve` handles them locally.");
  }

  // 4. HTML references: missing files, wrong case, absolute paths
  for (const html of files.filter((f) => /\.html?$/i.test(f))) {
    const text = fs.readFileSync(path.join(root, html), "utf8");
    const dirOf = path.posix.dirname(html);
    const refs = [...text.matchAll(/\b(?:src|href)\s*=\s*["']([^"'#?]+)/gi)].map((m) => m[1]);
    for (const ref of refs) {
      if (/^(https?:|data:|blob:|mailto:|javascript:|\/\/)/i.test(ref) || ref.includes("${") || ref.includes("{{")) continue;
      if (ref.startsWith("/")) {
        add("warn", `${html} uses an absolute path "${ref}". It breaks when the game lives in a sub-folder (github.io/your-repo/).`, `Change it to a relative path: "${ref.replace(/^\/+/, "")}".`);
        continue;
      }
      const target = path.posix.normalize(path.posix.join(dirOf === "." ? "" : dirOf, ref));
      if (files.includes(target)) continue;
      const ci = lowerMap.get(target.toLowerCase());
      if (ci) add("error", `${html} links "${ref}" but the file is "${ci}". Works on Windows, breaks on every web host (they are case-sensitive).`, `Rename the file or fix the link so the capitals match.`);
      else if (!files.some((f) => f.startsWith(target + "/"))) add("warn", `${html} links "${ref}", which does not exist in the build.`, "Make sure the export copied every asset, or remove the reference.");
    }
  }

  // 5. Threads / SharedArrayBuffer need cross-origin isolation
  const jsFiles = files.filter((f) => f.endsWith(".js")).slice(0, 80);
  const needsIsolation = jsFiles.some((f) => {
    const t = fs.readFileSync(path.join(root, f), "utf8").slice(0, 3_000_000);
    return /SharedArrayBuffer|crossOriginIsolated|ENVIRONMENT_IS_PTHREAD/.test(t);
  });
  const hasCoi = files.some((f) => /coi-serviceworker/.test(f));
  if (needsIsolation && !hasCoi) {
    add("warn", "The build uses threads (SharedArrayBuffer). Browsers only allow that with COOP/COEP headers, which GitHub Pages and itch.io (by default) do not send.",
      "Run `pba wrap <folder>` to add a service worker that enables it, or export without threads (Godot 4.3+: uncheck \"Thread Support\").");
  }

  // 6. Leftovers that should not ship
  for (const f of files) {
    if (/\.(pdb|map|psd|blend|aseprite|kra|xcf)$/i.test(f)) { add("info", `${f} looks like a development file.`, "Delete it from the web build to save bandwidth."); }
  }

  return { root, issues, files: files.length, totalMB: +(total / MB).toFixed(1), needsIsolation };
}
