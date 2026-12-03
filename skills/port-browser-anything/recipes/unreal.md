# Unreal Engine → Web

**Difficulty ★★★★★. Be honest with the user.**

Epic removed the official HTML5 target after UE 4.23. Options, best first:

1. **UE 4.23 or earlier:** the HTML5 platform still exists (community-maintained since 4.24). Old, but works for small projects.
2. **Pixel Streaming:** the game runs on a server with a GPU and streams video to the browser. Works for any UE version, but needs a paid always-on server — not "free static hosting".
3. **Third-party WebGPU exporters** for UE5 exist commercially; evaluate cost and licence with the user.
4. **Rewrite (Strategy D)** in Godot or a JS engine reusing models/textures/audio exported from Unreal. Realistic only for small games.

Explain these trade-offs before doing anything.
