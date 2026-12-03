# Flash (.swf) → Web

**Strategy C with Ruffle. Difficulty ★☆☆☆☆**

1. Download the **Ruffle self-hosted** package (ruffle.rs → Downloads → "Self-hosted") and unzip into `web-build/ruffle/`.
2. `web-build/index.html`:
   ```html
   <!doctype html><meta charset="utf-8"><title>My Flash game</title>
   <style>html,body{margin:0;height:100%;background:#000}#p{width:100%;height:100%}</style>
   <div id="p"></div>
   <script src="ruffle/ruffle.js"></script>
   <script>
     const player = window.RufflePlayer.newest().createPlayer();
     player.style.width = "100%"; player.style.height = "100%";
     document.getElementById("p").appendChild(player);
     player.load("game.swf");
   </script>
   ```
3. Copy `game.swf` next to it. ActionScript 1/2 is very well supported; AS3 support is good but not complete — test thoroughly.
Only `.fla` source? Export a `.swf` with Adobe Animate, or port to HTML5 Canvas via Animate's "HTML5 Canvas" document type.
