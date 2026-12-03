# Electron app → Web

**Strategy D-lite. Difficulty ★★☆☆☆**

The UI (renderer) is already web. Remove the desktop-only parts:
1. Build only the renderer (Vite/Webpack output) into `web-build/`.
2. Find every `require('electron')`, `ipcRenderer`, `remote`, Node module (`fs`, `path`, `child_process`) used by the renderer.
3. Replace them: file open/save → `<input type="file">` / File System Access API / download link; storage → IndexedDB/localStorage; menus → in-page menu; native notifications → Notification API; anything needing the main process → a small web API server or drop the feature.
4. Put the replacements behind one `platform.js` module so the desktop build keeps working.
