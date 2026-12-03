# Ren'Py → Web

**Strategy A. Difficulty ★★☆☆☆**

1. Ren'Py **7.4+ / 8.x** launcher → select the project → **Web (Beta)** → *Build Web Application* (the launcher downloads the web support the first time).
2. Copy the generated folder (`<game>-<version>-dists/<game>-<version>-web`) into `web-build/`.
3. Test with `pba serve web-build`.

Gotchas: large games load slowly — use *progressive download* (`progressive_download.txt`), prefer WebP/OGG/WebM assets. Python modules with C extensions don't work. Very old Ren'Py 6 projects: update to Ren'Py 8 first.
