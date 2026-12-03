# Publicar en npm

Cuando el paquete esté en npm, cualquiera podrá usarlo sin clonar nada:

```sh
npx port-browser-anything go
```

## 1. Primera publicación (manual, solo una vez)

npm solo permite configurar la publicación automática en paquetes que ya existen, así que la primera vez se publica a mano.

1. Crea una cuenta en https://www.npmjs.com/signup y **activa la verificación en dos pasos** (Account → Two-Factor Authentication).
2. En la carpeta del repositorio:
   ```sh
   npm login
   npm test
   npm pack --dry-run     # revisa la lista: bin/, src/, templates/, skills/, README, LICENSE
   npm publish --access public
   ```
3. Compruébalo desde otra carpeta: `npx port-browser-anything --version` → `0.1.0`.

## 2. Activar la publicación automática (Trusted Publishing)

Así las siguientes versiones se publican desde GitHub Actions sin guardar ningún token.

1. https://www.npmjs.com/package/port-browser-anything → **Settings** → **Trusted Publisher** → **GitHub Actions**.
2. Rellena:
   - Organization or user: `jekooo2814`
   - Repository: `port-browser-anything`
   - Workflow filename: `release.yml`
   - Environment: (vacío)
3. Recomendado: en esa misma página, en **Publishing access**, elige *"Require two-factor authentication and disallow tokens"*.

## 3. Publicar una versión nueva

```sh
npm version patch        # 0.1.0 → 0.1.1 (o minor / major); crea el commit y la etiqueta v0.1.1
git push --follow-tags
```

El workflow [`release.yml`](.github/workflows/release.yml) comprueba que la etiqueta coincide con `package.json`, pasa los tests y publica con *provenance* (npm muestra que el paquete se compiló desde este repositorio).

Mantén también `version` de `.claude-plugin/plugin.json` igual que la de `package.json`.

## 4. Nota sobre las publicaciones por etapas

npm puede retener una versión nueva como *staged release* (aparece una versión `0.0.0-stage` de reserva) hasta que la apruebes en npmjs.com con tu verificación en dos pasos. Hasta entonces `npx` instala la reserva vacía: comprueba siempre `npm view port-browser-anything dist-tags`.
