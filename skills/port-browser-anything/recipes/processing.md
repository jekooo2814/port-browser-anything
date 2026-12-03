# Processing (Java mode) → Web (p5.js)

**Strategy D-light (translate to p5.js). Difficulty ★☆☆☆☆–★★☆☆☆**

Processing sketches translate almost line by line to [p5.js](https://p5js.org), which runs in any browser.

| Processing (Java) | p5.js |
|---|---|
| `void setup() {}` / `void draw() {}` | `function setup() {}` / `function draw() {}` |
| `size(800, 600);` | `createCanvas(800, 600);` |
| `int x = 0; float y; String s;` | `let x = 0; let y; let s;` |
| `PImage img = loadImage("a.png");` | `let img;` + `function preload() { img = loadImage("a.png"); }` |
| `ArrayList<Ball> balls = new ArrayList<Ball>();` | `let balls = [];` |
| `class Ball { Ball() {} }` | `class Ball { constructor() {} }` |
| `keyPressed()`, `mousePressed()` | same names |
| `println()` | `console.log()` / `print()` |
| `color c = color(255,0,0);` | `let c = color(255, 0, 0);` |

## Steps
1. Create `web-build/index.html` that loads p5 (`https://cdn.jsdelivr.net/npm/p5@1/lib/p5.min.js`) and `sketch.js`.
2. Translate each `.pde` tab into JS (one file or several `<script>` tags). Copy the `data/` folder next to it and keep paths relative.
3. Replace libraries: `processing.sound` → `p5.sound`; `minim` → `p5.sound`; `controlP5` → `createButton`/`createSlider`.

## Gotchas
- Integer division: Java `5/2 == 2`, JS gives `2.5`. Use `floor()` where the sketch relies on it.
- `loadStrings` / `loadImage` are asynchronous in p5: call them in `preload()`.
- Processing **Python mode** → [pyp5js](https://github.com/berinhard/pyp5js) (Python + p5.js in the browser) or translate to JS the same way.
