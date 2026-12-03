// Zero-dependency ZIP writer, made for itch.io / Newgrounds / Game Jolt HTML5 uploads.
// The *contents* of the build folder go to the zip root, so index.html is at the top.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { listFiles } from "./detect.mjs";

const CRC_TABLE = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
export function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Already-compressed formats: storing them is faster and the zip is not bigger.
const STORE = /\.(png|jpe?g|gif|webp|avif|mp3|ogg|opus|m4a|mp4|webm|zip|gz|br|woff2?|pck|unityweb|jsdos)$/i;

function dosTime(d) {
  return {
    time: ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xffff,
    date: (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff,
  };
}

/** Zip every file of `dir` into `out`. Returns { out, files, bytes }. */
export function zipDir(dir, out) {
  const root = path.resolve(dir);
  const outAbs = path.resolve(out);
  const files = listFiles(root, { maxDepth: 32, maxFiles: 100000 })
    .filter((f) => path.resolve(root, f) !== outAbs)
    .sort((a, b) => (a === "index.html" ? -1 : b === "index.html" ? 1 : a.localeCompare(b)));
  if (files.length > 65535) throw new Error("Too many files for a simple zip (> 65535).");
  const chunks = [];
  const central = [];
  let offset = 0;
  const { time, date } = dosTime(new Date());
  for (const rel of files) {
    const data = fs.readFileSync(path.join(root, rel));
    if (offset > 0xfffffff0 || data.length > 0xfffffff0) throw new Error("Build too big for a simple zip (> 4 GB).");
    const name = Buffer.from(rel, "utf8");
    const crc = crc32(data);
    let method = 0, body = data;
    if (!STORE.test(rel) && data.length > 64) {
      const d = zlib.deflateRawSync(data, { level: 9 });
      if (d.length < data.length) { method = 8; body = d; }
    }
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(method, 8); local.writeUInt16LE(time, 10); local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(body.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26); local.writeUInt16LE(0, 28);
    chunks.push(local, name, body);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(method, 10); cen.writeUInt16LE(time, 12); cen.writeUInt16LE(date, 14);
    cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(body.length, 20); cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(name.length, 28); cen.writeUInt32LE(offset, 42);
    central.push(cen, name);
    offset += 30 + name.length + body.length;
  }
  const cenSize = central.reduce((s, b) => s + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cenSize, 12); end.writeUInt32LE(offset, 16);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  fs.writeFileSync(outAbs, Buffer.concat([...chunks, ...central, end]));
  return { out: outAbs, files: files.length, bytes: fs.statSync(outAbs).size };
}
