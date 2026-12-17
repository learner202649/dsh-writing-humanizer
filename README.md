# DSH Writing Humanizer

English | [简体中文](README.zh.md)

A native [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) plugin for editing prose without flattening it. It bundles two carefully scoped editing skills (Chinese and English) and adds one local, deterministic **advisory** style screen. It is built for people who want writing to sound less like a template and more like its author, **not** for chasing an AI-detector score.

> **Status:** v0.1.1, verified in the maintainer environment on DSH `0.3.0-rc.3` (Windows): the local bundle was installed through the plugin manager, both skills appeared in the session catalog, `writing-humanizer-zh` loaded through the `skill` tool, and `writing_audit` was called successfully by a model agent. All 22 automated tests pass. Icon rendering was not visually verified. Source is published at [learner202649/dsh-writing-humanizer](https://github.com/learner202649/dsh-writing-humanizer); there is no npm release yet. Details and limits: [docs/VERIFICATION.md](docs/VERIFICATION.md).

## What it adds

| Capability | Name | What it does |
|---|---|---|
| Chinese editing skill | `writing-humanizer-zh` | Reviews Chinese drafts for hollow phrasing, repetition, formulaic contrasts, promotional tone and chatbot residue. Preserves facts, certainty and author voice. Adapted from [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh). |
| English editing skill | `writing-humanizer-en` | Rewrites English prose so it sounds like its writer, using a pattern catalogue and explicit “what to protect” rules. Adapted from [blader/humanizer](https://github.com/blader/humanizer). |
| Local audit tool | `writing_audit` | Screens Chinese or English prose for candidate AI-style cues, placeholders and chatbot leftovers; reports line/column positions, plain sentence metrics and short revision cues. Pure local text processing, zero dependencies. |

The two skills are loaded through DSH's **skills registry**; `writing_audit` is registered through DSH's **tools registry**. The plugin makes no network requests and has no install scripts or runtime dependencies. The skills provider reads the two bundled `SKILL.md` files on demand; the audit call itself reads no files.

## Reused tools and sources

| Component | Reused source | Pinned version | License | How it is reused and changed |
|---|---|---|---|---|
| `writing-humanizer-zh` | [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh) | commit `f4518a8eab97b8bfebc66a89d34320a89bef6930` | MIT © 2026 歸藏 | Reuses the upstream Chinese editing guidance. Only the YAML front matter was replaced for DSH registration; the instructional body is kept verbatim. |
| `writing-humanizer-en` | [blader/humanizer](https://github.com/blader/humanizer) | commit `a7d8ee075f06e624024beac0d4485b179a5e16ab` | MIT © 2025 Siqi Chen | Reuses the upstream English editing guidance (v5.0.0). Only the YAML front matter was replaced; the instructional body is kept verbatim. |
| `writing_audit` | Original work of this repository | v0.1.1 | MIT | The scanner, cue lists, metrics and report formatter are original. They do not copy or depend on another humanizer or AI detector. |

The plugin runs on DeepSeek Harness and uses its public Skills/Tools APIs; no DSH source code is bundled. Other tools mentioned in the original research — including Stop Slop, harshaneel/humanize, humanizer-pro, Vale, ai-tells, textlint, LanguageTool, dislop, Undetectable AI, StealthGPT and GPTHuman — are **not** bundled, required or called by this plugin. The upstream Humanizer-zh file contains its own credits (blader/humanizer v3.0.0, Humanizer-zh PR 39, Stop Slop, Wikipedia: Signs of AI writing); those are upstream references, not separately vendored components here.

Full source inventory and reuse scope: [docs/SOURCES.md](docs/SOURCES.md). Licence copies and notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Requirements

- **Recommended and tested:** DeepSeek Harness `0.3.0-rc.3`. This is the verified baseline, not a hard gate: the package deliberately sets no `engines.dsh`, so DSH does not reject other versions only because of a declared range. Other DSH versions may work but are untested.
- Node.js 20+ only for local development and tests. DSH provides its own runtime for normal use.

## Install

### DSH Desktop (local folder)

1. Clone or download this repository. The folder containing `package.json` is the plugin package.

   ```sh
   git clone https://github.com/learner202649/dsh-writing-humanizer.git
   ```

2. Open **Plugins** in DSH and choose **Add plugin** (or the equivalent local-directory install control), then select this folder.
3. Confirm the bundle row `writing-humanizer` is enabled. An already-open session may pick up new skills at its next step; if not, start a new session.

DSH's own guide covers [publishing and installing bundles](https://deepseek-harness.github.io/deepseek-harness/develop/basic/publish.md). The plugin is not yet published to npm, so select the local directory.

After installation, check that the plugin appears as **Writing humanizer** / **写作润色（去 AI 味）** and that its tools include `writing_audit`.

### Quick check

In a session with the plugin enabled:

```text
请用 writing-humanizer-zh 润色下面这段中文，保留事实和原作者的评论语气，不新增信息：
……
```

or invoke the skill directly:

```text
/writing-humanizer-zh 帮我把这段改得自然一些，保留所有数字和引用。
```

English:

```text
/writing-humanizer-en Edit this paragraph. Keep the meaning and my voice; explain only the edits that matter.
```

For a first look at the audit tool:

```text
先用 writing_audit 检查下面这段，再按 high / medium 的发现修改；不要为了显得像人而编造细节：
……
```

## What the skills do

Both skills treat editing as craft, not concealment.

- **Humanizer-zh** starts with four priorities: preserve information and certainty; stay within the requested scope and register; match the author's voice; edit only real expression problems. Its pattern list is presented as checking clues, not a word blacklist. Formal, academic and technical registers are kept where they belong.
- **Humanizer** leads with the reader, states what to protect (quotations, claims, attributions, names, dates, numbers, comparisons, actions), then works through patterns such as staged contrasts, inflated claims, stock AI vocabulary, automatic closers and chatbot leftovers. A rewrite that needs no change returns the original text.

Neither skill is an authorship detector. Both instruct the model to preserve meaning and not to invent experiences, data, citations or measurements to sound more human.

## The `writing_audit` tool

### When to call it

Ask the agent to call `writing_audit` on a draft before delivery or after a rewrite. It returns leads for human or model review; it never edits a file or changes the text itself.

### Input

```json
{
  "text": "在当今这个快速发展的时代，……",
  "language": "auto"
}
```

- `text` (required): up to 100,000 characters. For longer documents, audit sections separately.
- `language` (optional): `auto` (default), `zh`, or `en`. `auto` picks the dominant language for the report and runs both rule sets for genuinely bilingual passages.

### Abridged sample output

```text
写作审计（仅供参考）
语言: zh | 82 字符 | 4 句子 | 1 段落
平均句长: 19.5 字 | 句长变异系数: 0.47

候选问题: 7 (high 1 / medium 6 / low 0)
分类: filler 3, ai-vocabulary 1, chat-residue 1, formula 1, promotional 1

- [high] zh/chat-residue · L1:70 “希望以上内容对你有所帮助”
  像是留在正文里的聊天机器人客套或残句。删掉它，直接进入你要对读者说的内容。
- [medium] zh/generic-opener · L1:1 “在当今这个快速发展的时代，人工智能正以前所未有的速度发展”
  这是很常见的宏大开场。可以直接从具体事实、矛盾或读者关心的问题写起。
……
说明：这是本地、确定性的文风筛查，不是 AI 检测器，也不对作者身份下结论。……
```

### What it checks

- **Chat residue**: things like “As an AI language model”, “I hope this helps”, “希望以上内容对你有所帮助”.
- **Placeholders**: `[TODO]`, `[Company Name]`, `待补充`, editing markers.
- **Filler and formulaic openings**: stock transitions, canned openings, numbered “first / second / finally” scaffolds, contrast formulas, generic closers.
- **Inflated or promotional language**: empty importance claims and promotional vocabulary.
- **Vague attribution**: “experts say”, “research shows”, “有研究表明” when no source follows.
- **Vocabulary candidates**: English words and Chinese business jargon that often pad model prose. Some are normal words in the right field; they are cues, not verdicts.
- **Punctuation and rhythm cues**: dash density and approximate sentence-length variation.

Findings have a severity of `high`, `medium` or `low`, a rule id, a category, and a one-based line/column. The report shows at most 25 findings by default (configurable through the library API) while still counting every hit. Fenced code, inline code and bare URLs are ignored by the patterns, and positions still map to the original text.

### What it deliberately does not do

- It does not assign an “AI probability”, a human score, or an authorship verdict.
- It does not guarantee passing GPTZero, Turnitin, Originality.ai, 知网 AIGC, 腾讯朱雀 or any other detector. Such scores are unreliable as authorship evidence and are outside this project's scope.
- It is not a grammar checker, fact checker, plagiarism checker, or automatic rewriter.
- Chinese and English cue lists are curated heuristics, not exhaustive linguistics. They will miss things and may flag deliberate style or legitimate field vocabulary. Use the context.

## A practical editing flow

1. Write or generate a draft with the specific facts you actually have.
2. Run `writing_audit`. Fix `high` findings first (unfinished placeholders, chatbot residue); review `medium` and `low` cues in context.
3. Invoke `writing-humanizer-zh` or `writing-humanizer-en` on the passages that need rewriting.
4. Compare against the original: numbers, dates, names, links, quotations, negations, conditions, uncertainty and attribution.
5. Read the result aloud. If a change made the writing less accurate or less like its author, revert it. A second audit is optional, not a target to drive to zero.

For academic, professional or published work, follow the applicable AI-use and disclosure rules. This plugin is for better writing, not for misrepresenting who wrote something.

## Privacy and security

- **No network calls.** The plugin itself does not fetch anything. Its rules and skills are local files.
- **Reading, not executing, draft text.** `writing_audit` performs regular-expression scans and arithmetic only. It has no filesystem, network, child-process, credential or environment access. It does not persist its own logs.
- **DSH session history still applies.** As with any DSH tool call, the arguments and result (including the text you ask it to audit) may be recorded in the session log. Loaded skills become part of the model context and are sent to your configured model provider as normal.
- **Small, auditable surface.** No runtime dependencies, no install scripts, no obfuscated code. The repository is plain ESM JavaScript, Markdown, JSON, SVG and one optional Python maintenance script.
- **Upstream skills are vendored at pinned commits** with their MIT licences. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Development

```sh
# Node 20+; no install step is required
npm test

# refresh the vendored upstream skills when intentionally bumping pins
python scripts/update-upstream-skills.py
```

`npm test` runs an in-process `node:test` harness (`test/run.js`) so it also works in sandboxes that deny child-process spawning. The suite covers the audit rules and limits, plugin registration with a fake DSH context, skill content, packaging metadata, the pinned-commit licences and the SVG icon.

## Repository layout

```text
.
├── index.js                         # DSH Host plugin: registers skills + tool
├── cordis.patch.yml                 # bundle row: id writing-humanizer
├── src/
│   ├── audit.js                     # scanning, metrics, formatting (pure)
│   └── rules.js                     # Chinese/English cue lists and heuristics
├── skills/
│   ├── writing-humanizer-zh/        # upstream body + licence + provenance
│   └── writing-humanizer-en/
├── locale/{en,zh}.json              # plugin manager display metadata
├── icon.svg                         # original quill/leaf icon
├── test/                            # node:test unit/package/plugin tests
├── docs/                            # design and publishing notes
├── scripts/update-upstream-skills.py
├── THIRD_PARTY_NOTICES.md
└── package.json
```

See [docs/DESIGN.md](docs/DESIGN.md) for the design rationale, [docs/VERIFICATION.md](docs/VERIFICATION.md) for what was actually exercised, and [docs/PUBLISHING.md](docs/PUBLISHING.md) for the GitHub/npm checklist.

## Credits and licence

This project is released under the [MIT License](LICENSE).

The bundled skills come from:

- [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh), MIT, © 2026 歸藏 — pinned at `f4518a8eab97`.
- [blader/humanizer](https://github.com/blader/humanizer), MIT, © 2025 Siqi Chen — pinned at `a7d8ee075f06`.

Only their YAML front matter was replaced for DSH skill registration; their instructional bodies are otherwise verbatim. All remaining code, tests, rule lists, locales, icon and documentation are original to this repository. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
