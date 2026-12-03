# C / C++ (SDL, raylib, SFML, OpenGL…) → Web

**Strategy B with Emscripten. Difficulty ★★★☆☆**

Install the Emscripten SDK (`emsdk install latest && emsdk activate latest`).

## Build
- CMake: `emcmake cmake -B build-web -DCMAKE_BUILD_TYPE=Release && cmake --build build-web`
- Make: `emmake make`
- Single command: `emcc main.c -O2 -sUSE_SDL=2 --preload-file assets -o web-build/index.html`

Common flags: `-sUSE_SDL=2 -sUSE_SDL_IMAGE=2 -sSDL2_IMAGE_FORMATS='["png"]' -sUSE_SDL_MIXER=2` (SDL3: `--use-port=sdl3`), `-sALLOW_MEMORY_GROWTH`, `--preload-file assets`, `-sMIN_WEBGL_VERSION=2`.
raylib: build raylib with `PLATFORM=PLATFORM_WEB`, link `libraylib.a`, `-sUSE_GLFW=3`.

## Required code changes
1. **Main loop:** replace `while(running){...}` with a frame function + `emscripten_set_main_loop(frame, 0, 1);` — or link with `-sASYNCIFY` and call `emscripten_sleep(0)` each frame (bigger, slower, but minimal change).
2. **OpenGL:** WebGL = OpenGL ES 2/3. Old fixed-function GL (`glBegin`) → `-sLEGACY_GL_EMULATION` (limited) or port to shaders.
3. **Files:** `--preload-file`, saves through `IDBFS` (`FS.mount(IDBFS, {}, '/save'); FS.syncfs(...)`).
4. **Threads:** `-pthread` needs cross-origin isolation (`pba wrap web-build`). Avoid if possible.
5. SFML has no official web backend → port the rendering to SDL2 or raylib.
6. Use `--shell-file` with a custom HTML template for a clean fullscreen canvas.
