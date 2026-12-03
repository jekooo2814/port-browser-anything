// A static server that gets the details right for web games:
// - correct MIME types (.wasm, .data, .pck, .unityweb …)
// - pre-compressed Unity/Emscripten builds (.br / .gz) served with Content-Encoding
// - COOP/COEP headers so SharedArrayBuffer / threads work (Godot 4, Emscripten pthreads)
// - no caching, so you always see your latest build
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

export const MIME = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".wasm": "application/wasm",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".m4a": "audio/mp4",
  ".mp4": "video/mp4", ".webm": "video/webm",
  ".ttf": "font/ttf", ".otf": "font/otf", ".woff": "font/woff", ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml",
  ".swf": "application/x-shockwave-flash",
  ".data": "application/octet-stream", ".pck": "application/octet-stream",
  ".unityweb": "application/octet-stream", ".mem": "application/octet-stream",
  ".zip": "application/zip", ".jsdos": "application/zip", ".apk": "application/octet-stream",
  ".avif": "image/avif", ".opus": "audio/ogg", ".flac": "audio/flac", ".aac": "audio/aac",
  ".glb": "model/gltf-binary", ".gltf": "model/gltf+json", ".ktx2": "image/ktx2",
  ".map": "application/json", ".csv": "text/csv; charset=utf-8", ".md": "text/markdown; charset=utf-8",
};

export function serve(dir, { port = 8080, host = "127.0.0.1", isolate = true, log = console.log, fallback = false } = {}) {
  const root = path.resolve(dir);
  if (!fs.existsSync(root)) return Promise.reject(new Error(`Folder not found: ${root}`));
  const server = http.createServer((req, res) => {
    let urlPath;
    try { urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
    let file = path.join(root, urlPath);
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end("Forbidden"); return; }
    try { if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html"); } catch { /* handled below */ }

    let encoding = null;
    let typeFrom = file;
    if (!fs.existsSync(file)) { res.writeHead(404, { "Content-Type": "text/plain" }).end(`404: ${urlPath}`); log(`  404 ${urlPath}`); return; }
    if (file.endsWith(".br")) { encoding = "br"; typeFrom = file.slice(0, -3); }
    else if (file.endsWith(".gz")) { encoding = "gzip"; typeFrom = file.slice(0, -3); }

    const headers = {
      "Content-Type": MIME[path.extname(typeFrom).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    };
    if (encoding) headers["Content-Encoding"] = encoding;
    if (isolate) {
      headers["Cross-Origin-Opener-Policy"] = "same-origin";
      headers["Cross-Origin-Embedder-Policy"] = "require-corp";
      headers["Cross-Origin-Resource-Policy"] = "cross-origin";
    }
    headers["Content-Length"] = fs.statSync(file).size;
    res.writeHead(200, headers);
    if (req.method === "HEAD") { res.end(); return; }
    fs.createReadStream(file).pipe(res);
  });
  // fallback: if the port is busy, try the next ones (8080 → 8081 …).
  return new Promise((resolve, reject) => {
    let tries = 0;
    const attempt = (p) => {
      server.once("error", (e) => {
        if (fallback && e.code === "EADDRINUSE" && tries++ < 20) attempt(p + 1);
        else reject(e);
      });
      server.listen(p, host, () => resolve(server));
    };
    attempt(port);
  });
}
