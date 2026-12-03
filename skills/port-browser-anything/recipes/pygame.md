# Python + pygame → Web

**Strategy B with pygbag. Difficulty ★★☆☆☆**

1. `pip install pygbag`
2. Entry file must be named **`main.py`** and the main loop must yield each frame:
   ```python
   import asyncio
   import pygame

   async def main():
       pygame.init()
       screen = pygame.display.set_mode((640, 480))
       clock = pygame.time.Clock()
       running = True
       while running:
           for event in pygame.event.get():
               if event.type == pygame.QUIT:
                   running = False
           # ... update + draw ...
           pygame.display.flip()
           clock.tick(60)
           await asyncio.sleep(0)   # ← lets the browser breathe

   asyncio.run(main())
   ```
3. `python -m pygbag --build .` → output in `build/web/`. Copy it to `web-build/`.
   `python -m pygbag .` also serves it at http://localhost:8000 for testing.

Gotchas: put all assets inside the game folder and load them with **relative** paths. Prefer **OGG** audio. No `threading`, `subprocess`, `tkinter`. Packages with C extensions only work if pygbag/pyodide provides them (numpy is available). Saves: write files normally; for persistence across reloads see pygbag docs (`platform.window.localStorage`).
See `examples/pygame-hello` in the repo.
