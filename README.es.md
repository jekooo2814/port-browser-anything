<h1 align="center">🌐 Port Browser Anything</h1>

<p align="center">
<b>Lleva cualquier juego o aplicación al navegador web — y deja que tu agente de IA haga la parte difícil.</b><br>
Godot · Unity · pygame · C/C++ · Rust · Go · C# · Java · LÖVE · Ren'Py · RPG Maker · GameMaker · Flash · DOS · Electron · Python · y más
</p>

<p align="center"><a href="README.md">🇬🇧 English</a></p>

---

Has hecho un juego (o tienes el código de uno que es tuyo) y quieres que la gente **lo juegue con un enlace**: sin descargar, sin instalar, en PC o en el móvil.
Port Browser Anything le da a tu agente de IA (Claude Code, Codex, Cursor, Gemini CLI, OpenCode…) una **guía paso a paso**, **24 recetas por motor** y una pequeña **CLI** que detecta los errores típicos de las versiones web. **No necesitas saber programar**: el agente hace el trabajo y te explica cada paso con palabras sencillas.

Inspirado en la familia *-anything* ([CLI-Anything](https://github.com/HKUDS/CLI-Anything), [rust-anything](https://github.com/erkamyaman/rust-anything)…).

## ⚡ Empieza en 2 minutos

**1. Pega esto en tu agente de IA**, abierto en la carpeta de tu juego:

```text
Porta este proyecto para que funcione en el navegador usando port-browser-anything
(https://github.com/jekooo2814/port-browser-anything). Clona ese repositorio en mi carpeta de usuario (no dentro de este proyecto),
instala su CLI con `npm install -g <esa carpeta>` y ejecuta `pba go` aquí. Lee
skills/port-browser-anything/SKILL.md de ese repositorio y síguelo paso a paso hasta que
`pba check web-build` no dé errores. Después ayúdame a publicarlo.
No sé programar: explícame cada paso de forma sencilla y pregúntame solo cuando me necesites.
```

**2.** Responde a sus preguntas y haz clic donde te diga.
**3.** Juega en `http://localhost:8080` y publícalo gratis en GitHub Pages o itch.io.

> 🧭 ¿Nunca has usado un agente de IA? Instala [Claude Code](https://claude.com/claude-code) (o Cursor / Codex / Gemini CLI), abre en él la carpeta de tu juego y pega el texto de arriba. Nada más.
> 🎛️ ¿Prefieres hacer clic? El [generador de prompts](https://jekooo2814.github.io/port-browser-anything/) te hace 3 preguntas y escribe el texto por ti.

### Instalar el skill de forma permanente (opcional)

```sh
git clone --depth 1 https://github.com/jekooo2814/port-browser-anything.git
npm install -g ./port-browser-anything   # ya puedes usar `pba` en cualquier carpeta
pba setup                                # skill para Claude Code + Codex
pba setup --project                      # + AGENTS.md, GEMINI.md y regla de Cursor
```
(Si no se permite la instalación global: `node port-browser-anything/bin/pba.mjs <comando>`.)

Plugin de Claude Code:

```text
/plugin marketplace add jekooo2814/port-browser-anything
/plugin install port-browser-anything
```

Después solo di: *"porta esto al navegador"*.

## 🧠 Cómo funciona

1. **Analiza**: detecta motor, versión y bloqueos web (hilos, sockets, DLLs, sistema de archivos…).
2. **Elige la vía más barata**: A) exportación web del motor · B) recompilar a WebAssembly · C) emulador/VM web · D) reescribir (último recurso).
3. **Bucle de port**: compilar en `web-build/` → `pba check` → `pba serve` → leer la consola → arreglar → repetir.
4. **Definición de terminado**: carga sin errores, se llega a jugar, controles y sonido funcionan, las partidas guardadas sobreviven a recargar.
5. **Publicar** en GitHub Pages (`pba deploy`) o itch.io, y un **informe sencillo** para ti.

## 🧰 La CLI (`pba`)

Sin dependencias, Node ≥ 18. Instálala como arriba y usa `pba <comando>`.

| Comando | Qué hace |
|---|---|
| `go` | Detecta el proyecto, revisa herramientas y te da el prompt para tu agente |
| `detect` · `doctor` · `prompt` · `recipes` | Detectar motor · herramientas que faltan · prompt listo · lista de recetas |
| `check <build>` | Busca lo que rompe las versiones web: mayúsculas en nombres, rutas absolutas, archivos > 100 MB, hilos sin aislamiento… |
| `wrap <build>` | Lo deja listo para publicar: hilos en GitHub Pages/itch.io, PWA, móvil, `--touch` con botones táctiles |
| `serve <build>` | Servidor local con las cabeceras correctas |
| `deploy <build>` | Crea el workflow para publicar en GitHub Pages |

Recetas completas: ver la tabla del [README en inglés](README.md#-recipes) o la carpeta [`recipes`](skills/port-browser-anything/recipes).

## ⚖️ Uso responsable

Porta solo lo que **hayas hecho tú o tengas derecho a distribuir**. Nada de juegos pirateados ni ROMs comerciales. Trabaja siempre sobre una **copia** del proyecto.

## Licencia

[MIT](LICENSE)
