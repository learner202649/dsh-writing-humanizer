# Publishing and release checklist

Publication status as of 2026-12-17 (Asia/Shanghai):

- **GitHub:** <https://github.com/learner202649/dsh-writing-humanizer> — public, default branch `main`.
- **Release tag:** `v0.1.1` (latest annotated tag; `v0.1.0` is kept as history).
- **npm:** not published yet.

## Repository metadata

- **Repository name:** `dsh-writing-humanizer` (same as the package name, so
  `package.json`, the plugin patch and the docs remain consistent).
- **About description (English):**
  `Native DeepSeek Harness plugin: Chinese & English writing-humanizer skills plus a local, dependency-free writing audit tool.`
- **中文简介：**
  `原生 DeepSeek Harness 写作插件：内置中英文去 AI 味技能，以及本地零依赖的写作筛查工具。`
- **Topics:** `deepseek-harness`, `dsh-plugin`, `writing`, `humanizer`,
  `ai-writing`, `chinese-writing`, `english-writing`, `linter`.
- **Website:** leave empty until there is a real homepage or npm page.
- `package.json` now carries the `homepage`, `repository` and `bugs` URLs for
  this GitHub repository.

## Maintainer checklist for future releases

1. Review `LICENSE` (MIT) and the copyright line (“dsh-writing-humanizer
   contributors”). Update the year or named owner if preferred.
2. Keep the npm package name consistent. If renaming it (for example to
   `@<owner>/dsh-writing-humanizer`), update `package.json`,
   `cordis.patch.yml`, `docs/`, tests and `index.js` references together.
3. Run `npm test` on Node 20 and a current LTS/feature release. The GitHub
   workflow in `.github/workflows/ci.yml` tests both.
4. Run `npm pack --dry-run` and inspect the payload. The `files` allowlist ships
   `index.js`, `src`, `skills`, `locale`, `docs`, `icon.svg`, the patch, both
   READMEs, third-party notices, LICENSE and CHANGELOG. The payload has 23
   files (about 56 KB packed). Tests, CI and maintenance scripts remain in the
   repository for contributors.
5. Keep the GitHub topics and description aligned with the metadata above. Do
   not claim official DeepSeek endorsement.
6. Add an entry to `CHANGELOG.md`, commit, tag the version and push the tag.

## Git workflow

The working copy uses `origin` →
<https://github.com/learner202649/dsh-writing-humanizer.git> on branch `main`.

For later changes:

```sh
npm test
git status
git add .
git commit -m "<focused change description>"
git push origin main
```

Installing directly from the GitHub repository or a release archive with DSH's
local plugin control is already supported and does not require npm. A GitHub
release can be created from the version tag after CI is green.

## npm publication

The unscoped name `dsh-writing-humanizer` was available on the public npm
registry when checked on 2026-12-17. `npm pack --dry-run` and
`npm publish --dry-run` both validate the 23-file payload (about 56 KB packed).
The actual publish was not completed from the maintainer environment because
that machine had no npm login (`npm whoami` returned `ENEEDAUTH`).

### First publish (interactive account login)

The first publish of a new package needs a logged-in npm account. Recent npm
versions require interactive 2FA/passkey confirmation in the browser; a
non-interactive agent or CI job cannot perform that first manual publish
without an existing authenticated session.

```sh
cd dsh-writing-humanizer
npm login --auth-type=web --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/
npm test
npm publish --access public --registry=https://registry.npmjs.org/
```

Complete the browser/passkey or authenticator prompt when npm asks for it. Do
not paste npm tokens into chat, issues or repository files. If the unscoped
name has become unavailable by the time you publish, use a scope you own (for
example `@<owner>/dsh-writing-humanizer`) and update `package.json`,
`cordis.patch.yml`, tests and docs consistently.

After publishing, verify with:

```sh
npm view dsh-writing-humanizer@0.1.1 name version dist.tarball license repository
```

### Later releases: trusted publishing (OIDC)

After the package exists on npm, configure a Trusted Publisher in the package's
npm settings to allow token-free releases from GitHub Actions. Use the GitHub
repository `learner202649/dsh-writing-humanizer` and the exact workflow
filename you will use (for example `.github/workflows/publish-npm.yml`). The
workflow needs `id-token: write` permission, npm CLI 11.5.1+ and Node 22.14+.
npm's official guide: <https://docs.npmjs.com/trusted-publishers>.

This repository currently contains the test workflow only. Add an npm release
workflow after the first manual publish and after configuring its Trusted
Publisher, so the OIDC path can be exercised and verified with a real release.

## Release verification record

Before a future release:

- [ ] `npm test` passes on Node 20 and a current LTS/feature release.
- [ ] The local directory installs in DSH through the supported plugin control.
- [ ] After installation, `writing_audit` is listed in the runtime tools and
      returns the advisory report on a real prompt passage.
- [ ] `writing-humanizer-zh` and `writing-humanizer-en` are visible in the
      session skill catalog. If icon/detail rendering cannot be checked in the
      current environment, report that limitation instead of implying a visual
      verification.
- [ ] No secrets, personal paths or private draft text are committed.
- [ ] `THIRD_PARTY_NOTICES.md`, `docs/SOURCES.md`, both upstream LICENSE copies
      and pinned commits match the vendored files.

The detailed check log for the original v0.1.0 working copy is in
[VERIFICATION.md](VERIFICATION.md). It is a log, not a guarantee for future DSH
versions.
