# Python app (scripts, CLI, tkinter, Flask…) → Web

**Strategy C/D. Difficulty ★★★☆☆**

- **Script / CLI / data tool:** run it with **Pyodide** or **PyScript** in the page; replace `input()`/`print()` with HTML inputs/outputs. Pure-Python and many scientific packages (numpy, pandas) work.
- **Streamlit app:** use **stlite** (Streamlit on Pyodide) — near zero changes.
- **tkinter / PyQt GUI:** not available in the browser. Rebuild the UI in HTML (agent can map each widget to an HTML element) and keep the logic in Python via Pyodide.
- **Flask / Django:** that's a server, not a browser app. Either host it (Render, Fly, Railway…) or, if it has no real backend needs, convert to static pages + Pyodide.
- No `subprocess`, threads limited, network only via `pyodide.http` / fetch (CORS rules apply).
