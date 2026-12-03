// Make a web build "ready to publish":
// - cross-origin isolation service worker (threads work on GitHub Pages / itch.io)
// - audio unlock (resumes Web Audio on the first click/tap/key: no more silent games)
// - PWA manifest (install to home screen, fullscreen) and mobile viewport
// - optional fullscreen button and on-screen touch controls that send keyboard events
// Idempotent: running it twice changes nothing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TEMPLATES = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "templates");

export function wrap(dir, { name = "My Game", touch = null, fullscreen = false, isolate = true, audio = true } = {}) {
  const root = path.resolve(dir);
  const indexPath = path.join(root, "index.html");
  if (!fs.existsSync(indexPath)) throw new Error(`No index.html in ${root}. Build/export for the Web first.`);
  let html = fs.readFileSync(indexPath, "utf8");
  const done = [];

  const injectHead = (snippet) => {
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${snippet}`);
    else html = `${snippet}\n${html}`;
  };
  const injectBody = (snippet) => {
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, `  ${snippet}\n</body>`) : `${html}\n${snippet}\n`;
  };
  const copy = (from, to) => fs.copyFileSync(path.join(TEMPLATES, from), path.join(root, to));

  if (!/name=["']viewport["']/i.test(html)) {
    injectHead(`  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`);
    done.push("added a mobile viewport");
  }

  if (!fs.existsSync(path.join(root, "manifest.webmanifest"))) {
    const icon = ["icon.png", "icon-512.png", "favicon.png", "logo.png"].find((f) => fs.existsSync(path.join(root, f)));
    const manifest = {
      name, short_name: name.slice(0, 12), start_url: ".", scope: ".", display: "fullscreen",
      orientation: "any", background_color: "#000000", theme_color: "#000000",
      icons: icon ? [{ src: icon, sizes: "512x512", type: "image/png", purpose: "any" }] : [],
    };
    fs.writeFileSync(path.join(root, "manifest.webmanifest"), JSON.stringify(manifest, null, 2));
    if (!html.includes("manifest.webmanifest")) injectHead(`  <link rel="manifest" href="manifest.webmanifest">`);
    done.push("added manifest.webmanifest (installable, fullscreen)");
  }

  if (audio && !html.includes("pba-audio-unlock.js")) {
    copy("audio-unlock.js", "pba-audio-unlock.js");
    injectHead(`  <script src="pba-audio-unlock.js"></script>`);
    done.push("added pba-audio-unlock.js (sound starts on the first click/tap/key)");
  }

  // Last in <head>, so it ends up FIRST (it must run before any other script).
  if (isolate && !html.includes("coi-serviceworker.js")) {
    copy("coi-serviceworker.js", "coi-serviceworker.js");
    injectHead(`  <script src="coi-serviceworker.js"></script>`);
    done.push("added coi-serviceworker.js (enables threads / SharedArrayBuffer on any static host)");
  }

  if (fullscreen && !html.includes("pba-fullscreen-button.js")) {
    copy("fullscreen-button.js", "pba-fullscreen-button.js");
    injectBody(`<script src="pba-fullscreen-button.js"></script>`);
    done.push("added a fullscreen button");
  }

  if (touch && !html.includes("pba-touch-controls.js")) {
    copy("touch-controls.js", "pba-touch-controls.js");
    injectBody(`<script src="pba-touch-controls.js" data-keys="${String(touch).replace(/"/g, "")}"></script>`);
    done.push(`added on-screen touch controls for: ${touch} (only shown on touch screens)`);
  }

  fs.writeFileSync(indexPath, html);
  return done;
}
