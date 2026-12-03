// Make a web build "ready to publish":
// - cross-origin isolation service worker (threads work on GitHub Pages / itch.io)
// - PWA manifest (install to home screen, fullscreen)
// - mobile viewport
// - optional on-screen touch controls that send keyboard events
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TEMPLATES = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "templates");

export function wrap(dir, { name = "My Game", touch = null, isolate = true } = {}) {
  const root = path.resolve(dir);
  const indexPath = path.join(root, "index.html");
  if (!fs.existsSync(indexPath)) throw new Error(`No index.html in ${root}. Build/export for the Web first.`);
  let html = fs.readFileSync(indexPath, "utf8");
  const done = [];

  const injectHead = (snippet) => {
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${snippet}`);
    else html = `${snippet}\n${html}`;
  };

  if (!/name=["']viewport["']/i.test(html)) {
    injectHead(`  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`);
    done.push("added a mobile viewport");
  }

  if (!fs.existsSync(path.join(root, "manifest.webmanifest"))) {
    const manifest = {
      name, short_name: name.slice(0, 12), start_url: ".", display: "fullscreen",
      orientation: "any", background_color: "#000000", theme_color: "#000000",
      icons: fs.existsSync(path.join(root, "icon.png")) ? [{ src: "icon.png", sizes: "512x512", type: "image/png" }] : [],
    };
    fs.writeFileSync(path.join(root, "manifest.webmanifest"), JSON.stringify(manifest, null, 2));
    if (!html.includes("manifest.webmanifest")) injectHead(`  <link rel="manifest" href="manifest.webmanifest">`);
    done.push("added manifest.webmanifest (installable, fullscreen)");
  }

  // Last, so it ends up as the FIRST element of <head> (it must run before any other script).
  if (isolate && !html.includes("coi-serviceworker.js")) {
    fs.copyFileSync(path.join(TEMPLATES, "coi-serviceworker.js"), path.join(root, "coi-serviceworker.js"));
    injectHead(`  <script src="coi-serviceworker.js"></script>`);
    done.push("added coi-serviceworker.js (enables threads / SharedArrayBuffer on any static host)");
  }

  if (touch && !html.includes("pba-touch-controls.js")) {
    fs.copyFileSync(path.join(TEMPLATES, "touch-controls.js"), path.join(root, "pba-touch-controls.js"));
    const tag = `<script src="pba-touch-controls.js" data-keys="${touch}"></script>`;
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `  ${tag}\n</body>`) : `${html}\n${tag}\n`;
    done.push(`added on-screen touch controls for: ${touch} (only shown on touch screens)`);
  }

  fs.writeFileSync(indexPath, html);
  return done;
}
