# Publishing to npm (maintainers)

Users run the CLI with `npx port-browser-anything …`, so every release must reach npm.

## 1. First publish (manual, once)

npm only lets you configure automatic publishing for packages that already exist, so the very first version is published by hand.

1. Create an account at https://www.npmjs.com/signup and **enable two-factor authentication** (Account → Two-Factor Authentication).
2. In the repository folder:
   ```sh
   npm login
   npm test
   npm pack --dry-run     # check the list: bin/, src/, templates/, skills/, README, LICENSE
   npm publish --access public
   ```
3. Check it from another folder: `npx port-browser-anything --version`.

## 2. Enable automatic publishing (Trusted Publishing)

Later versions are published from GitHub Actions without storing any token.

1. https://www.npmjs.com/package/port-browser-anything → **Settings** → **Trusted Publisher** → **GitHub Actions**.
2. Fill in:
   - Organization or user: `jekooo2814`
   - Repository: `port-browser-anything`
   - Workflow filename: `release.yml`
   - Environment: (empty)
3. Recommended: on the same page, under **Publishing access**, choose *"Require two-factor authentication and disallow tokens"*.

## 3. Release a new version

```sh
npm version minor        # 0.2.0 → 0.3.0 (or patch / major); creates the commit and the v0.3.0 tag
git push --follow-tags
```

The [`release.yml`](.github/workflows/release.yml) workflow checks that the tag matches `package.json`, runs the tests and publishes with *provenance* (npm shows that the package was built from this repository).

Keep `version` in `.claude-plugin/plugin.json` equal to the one in `package.json`.

## 4. Staged releases

npm may hold a new version as a *staged release* (a `0.0.0-stage` placeholder appears) until you approve it on npmjs.com with your second factor. Until then `npx` installs the previous version: always check `npm view port-browser-anything dist-tags`.
