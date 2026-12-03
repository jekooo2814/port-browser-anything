# Unity → Web (WebGL)

**Strategy A. Difficulty ★★☆☆☆**

## Steps
1. Install the **WebGL Build Support** module for the project's Unity version (Unity Hub → Installs → ⚙ → Add modules).
2. *File → Build Settings* (Unity 6: *Build Profiles*) → **WebGL / Web** → *Switch Platform*.
3. *Player Settings → Publishing Settings*:
   - **Compression Format: Disabled**, or keep Gzip/Brotli and tick **Decompression Fallback** (GitHub Pages and many hosts can't serve `.br/.gz` correctly).
   - Tick *Data Caching*.
4. Build into `web-build/`.

Batch mode (agent): add an editor script with `BuildPipeline.BuildPlayer(..., "web-build", BuildTarget.WebGL, ...)` and run
`Unity -batchmode -quit -projectPath . -executeMethod WebBuild.Build -logFile -`.

## Gotchas
- No `System.Threading` threads, no raw sockets (use WebSockets / Unity Transport WebSocket), no `System.IO` outside `Application.persistentDataPath` (IndexedDB-backed; call `PlayerPrefs.Save()`).
- Plugins with native DLLs won't work; look for WebGL-compatible versions or `.jslib` replacements.
- Mobile browsers work from Unity 2022+; keep memory modest.
- Shrink: Code stripping High, texture compression ASTC/ETC2 or DXT, remove unused packages.
