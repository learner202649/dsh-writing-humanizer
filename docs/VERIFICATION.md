# Verification log

- Date: 2026-12-17 (Asia/Shanghai)
- Environment: Windows desktop session, DeepSeek Harness Desktop / profile `desktop`
- DSH runtime reported by `Runtime.getVersion`: **`0.3.0-rc.3`**
- Node used for the checks: **v24.22.3** (bundled runtime Node)

This is a record of what was exercised for the v0.1.0 working copy. It is not a
guarantee for other DSH versions or platforms.

## Automated tests

Command run from the repository root:

```text
node test/run.js
```

Result: **22 tests, 22 pass, 0 fail**.

Coverage includes:

- Chinese and English cue detection on intentionally AI-ish samples;
- clean Chinese and English samples produce no high/medium cues (English clean
  sample: zero findings);
- one-based line/column mapping and excerpts;
- code fences, inline code and bare URLs ignored without shifting positions;
- placeholder and chatbot-residue high-severity findings;
- dash and ordinal threshold heuristics, including below-threshold cases;
- bilingual auto detection and report-language messages;
- sentence metrics and paragraph counting;
- finding display limit with full counts;
- rejected malformed input;
- plugin `apply()` with a mock DSH context: provider name, both skill names,
  invocation flags, content loading from both `SKILL.md` files, tool schema,
  render output, argument validation;
- package manifest/bundle patch/locale/icon/licence/provenance checks.

Note: running `node --test` directly in this particular sandbox hit `spawn EPERM`
because Node's default test runner spawns a child process per file. The
repository's `npm test` therefore uses `test/run.js`, which imports the same
`node:test` files in one process. The in-process result is the 22/22 above. No
GitHub Actions run has occurred yet because the repository has not been pushed.

`npm test` was also run through the system npm shim and passed 22/22.
`npm pack --dry-run --json` succeeded (with the npm cache redirected inside the
workspace because the default cache was not writable here): the publish payload
has **23 files**, about **56 KB** compressed / **139 KB** unpacked. It includes
the runtime modules, skills, licences, locales, icon, READMEs and docs
(including `docs/SOURCES.md`); tests, CI workflow and maintenance scripts stay
in the GitHub repository.

## Installation into DSH

Action: local bundle install from the repository checkout
(`<workspace>/dsh-writing-humanizer`) using the plugin manager's
`install_bundle`.

Authoritative result summary:

- stage: `enable`
- bundle: `dsh-writing-humanizer`, version `0.1.0`
- enabled: `true`, changed: `true`
- application: **`applied`**
- plugin-manager warnings: `[]`
- package manager exit code: `0`
- no build scripts were pending or approved; the package has no dependencies
  and no install scripts.

No other DSH profile setting, preset or permission mode was changed for this
work. The bundle is installed in the current `desktop` profile; turning it off
or removing it is available from DSH's plugin management UI.

## Runtime discovery

- Immediately after installation, the session's available-skills catalog was
  replaced and listed both:
  - `writing-humanizer-zh`
  - `writing-humanizer-en`
  Each has the routing description supplied by this plugin's provider.
- Calling the ordinary `skill` tool with `{"name":"writing-humanizer-zh"}`
  returned the full Chinese instructions inside a canonical
  `<skill_content name="writing-humanizer-zh">` block with:
  - `Resources for this skill are managed by provider "writing-humanizer"`.
  The returned content included the DSH front matter, the “编辑约束与优先级”
  section and the 31 editing patterns.
- Host `Tool.listTools` after installation included `writing_audit` with:
  - required: `text`;
  - optional `language`: enum `auto` / `zh` / `en`, default `auto`;
  - `additionalProperties: false`;
  - the description shown in `index.js`.

## End-to-end model tool call (runtime, not just unit mock)

A fresh runtime subagent that had not edited any files was asked to check
whether `writing_audit` was available and, if so, call it once with this text:

```text
在当今这个快速发展的时代，值得注意的是，赋能千行百业不是一句口号，而是实实在在的行动。综上所述，未来可期。希望以上内容对你有所帮助。
```

Result reported by that runtime agent:

- tool was available and the call succeeded;
- raw output began with `写作审计（仅供参考）`;
- language/metrics line: `语言: zh | 66 字符 | 3 句子 | 1 段落`;
- totals: `候选问题: 7 (high 1 / medium 6 / low 0)`;
- categories included `filler 3`, `ai-vocabulary 1`, `chat-residue 1`,
  `formula 1`, `promotional 1`;
- it reported `zh/empty-transition` twice (on “值得注意的是” and “综上所述”),
  and `zh/chat-residue` once, on “希望以上内容对你有所帮助” at `L1:54`;
- the footer identified the output as an advisory style screen, not an AI
  detector.

This confirms that the tool is reachable through DSH's real tool pipeline and
executes against the installed plugin copy, not only against the local source
import in tests.

## GitHub publication

- Repository: <https://github.com/learner202649/dsh-writing-humanizer> (public, default branch `main`).
- Initial source commit: `a71d90159b1f8edab3c8aa010286dae4966aec8a`
  (`feat: initial DSH writing humanizer plugin`), 33 files.
- GitHub Actions run [49965837505](https://github.com/learner202649/dsh-writing-humanizer/actions/runs/49965837505):
  both matrix jobs, `test (20.x)` and `test (24.x)`, completed with
  `success`.
- The follow-up commit restores the pure SPDX MIT text in `LICENSE` and
  records this publication; it does not change plugin runtime code. The
  annotated tag `v0.1.0` marks the initial release; `v0.1.1` is the later
  compatibility update described below.

## Not visually verified in this environment

- Rendered plugin icon in the Plugins page. The SVG is original, is 36×36 with
  a 36×36 viewBox, contains no text/scripts/remote references, and passes the
  structural package test. Headless Chrome could not be used for a screenshot
  in this sandbox (process/mojo access denied), and no DSH browser-control
  session was used. Inspect the icon after opening Plugins in the desktop UI.
- Localized plugin detail page rendering. `meta.detail` is deliberately omitted
  so the package README is the fallback; locale JSON files parse and carry
  title/description only.
- The `/writing-humanizer-zh` slash gesture through the composer. The skills are
  registered with `userInvocable: true`; the model-invocation `skill` tool path
  was exercised. The exact user gesture should be tried in the desktop UI.
- Loading `writing-humanizer-en` via the runtime `skill` tool. It is present in
  the catalog and its full file is read in the plugin test; the Chinese one was
  additionally loaded through the runtime skill tool.

## Not yet performed

- npm publish.
- Testing on macOS/Linux or on DSH versions other than `0.3.0-rc.3`.

## v0.1.1 compatibility update (2026-12-17)

- `package.json` version moved from `0.1.0` to `0.1.1`.
- The manifest-level `engines.dsh: "^0.3.0-rc.3"` gate was **removed**. Only
  `engines.node: ">=20"` remains. DSH `0.3.0-rc.3` is now documented in the
  READMEs and design notes only as the recommended, tested baseline; it is no
  longer a machine-enforced requirement of the bundle.
- `test/package.test.js` now asserts that `engines.dsh` is absent; the test
  suite still passes 22/22. README, CHANGELOG, design, source and publishing
  docs were updated accordingly. Upstream skill bodies are unchanged.
- The locally installed, linked plugin was recomposed after the change
  (`plugin_manager set_plugin` → `application: applied`, no warnings).
- A fresh runtime agent call to `writing_audit` after recomposition succeeded
  on English text and returned `en/ai-vocabulary` (on “delve” and “tapestry”),
  `en/empty-transition` (“In conclusion”) and `en/chat-residue` (“I hope this
  helps”), with the advisory output header intact. This confirms the installed
  plugin remains usable after the manifest change.
