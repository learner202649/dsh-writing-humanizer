# Design notes

## Problem

Agent output often reads like a template even when the facts are correct: stock
openers, symmetrical paragraphs, inflated significance, vague attribution and
chatty closers. The usual fixes fall into two camps:

1. **Humanizer websites / browser extensions** rewrite the text after copying
   it out, making the agent workflow awkward and sending drafts to another
   vendor.
2. **Prompt-only skills** are easy to install but provide no deterministic
   feedback; small language models can ignore them, and users cannot see which
   sentences triggered a rule.

This plugin combines a focused pair of editing skills with a local, inspectable
audit tool. It gives the agent both the *editorial judgement* and a *feedback
instrument*, without shipping a detector or another hosted service.

## Goals

- A native, one-folder DSH Host bundle usable by non-developers.
- Useful out of the box for Chinese and English prose.
- Preserve facts, quotations, numbers, uncertainty, attributions and author
  voice; never instruct the model to fabricate specifics.
- An audit tool that is deterministic, local, fast, dependency-free and honest
  about its limits.
- Small enough to audit in a single sitting before installing or publishing.
- Explicit upstream attribution and pinned provenance.

## Non-goals

- Claiming or estimating whether text is AI-generated.
- Passing or defeating any AI detector, plagiarism checker or watermark.
- Automatically rewriting a file, paraphrasing for avoiding similarity checks,
  or changing an author's substantive claims.
- Replacing a grammar checker, fact checker or domain editor.
- Shipping browser-extension UI, a remote service, telemetry, or an LLM API
  client.

## Architecture

```text
DSH Desktop / CLI
  └─ bundle manifest (package.json dsh.bundle.patch)
       └─ cordis.patch.yml inserts Host row: id "writing-humanizer" → "dsh-writing-humanizer"
            └─ index.js apply(ctx)
                 ├─ ctx.skills.registerProvider(() => provider)
                 │    ├─ writing-humanizer-zh  → skills/writing-humanizer-zh/SKILL.md
                 │    └─ writing-humanizer-en  → skills/writing-humanizer-en/SKILL.md
                 └─ ctx.tools.register(WRITING_AUDIT_TOOL)  → tool name "writing_audit"
                      └─ src/audit.js + src/rules.js (pure functions)
```

The plugin is a normal ESM Host plugin: `name`, `inject: ['skills', 'tools']`,
`apply(ctx)`. It uses only the public service methods documented by DSH and has
no imports from DSH packages. Using raw JSON Schema for the tool avoids any
runtime module resolution or peer-dependency problem.

### Why skills are registered through a provider

DSH has its own Skill registry. It is separate from a directory scanner and
from a Claude Code plugin manifest. Registering a provider means:

- the two skills appear in the regular DSH skill catalog with their routing
  descriptions;
- content is read from disk on demand, so editing the installed checkout and
  recomposing the plugin picks up changes;
- the provider lifecycle is owned by the plugin scope and reloadable;
- it works no matter which project directory a session is using, unlike a
  project-local `.dsh/skills` copy.

The candidates are marked both model-invocable and user-invocable. A model can
load them using the standard `skill` tool; a user can invoke them with `/name`
in the standard DSH way. The upstream skill text is not modified apart from its
YAML front matter.

### Why a raw tool definition instead of importing `defineTool`

`defineTool` is a convenience exported by the DSH installation. A third-party
plugin that imported it would need to resolve a peer package from the host.
The `ctx.tools.register` contract accepts a raw `ToolDefinition` with JSON
Schema. This plugin uses that form and validates its own two optional fields,
keeping the bundle self-contained and portable across compatible DSH versions.

## Audit design

### Rule shape

Each language has a list of `rule(id, category, severity, regex, messageZh,
messageEn)` entries. Regexes run against a *masked* copy of the text where
fenced code blocks, inline code and bare URLs have been replaced with spaces
of equal length. This avoids flagging code tokens while keeping every
line/column position aligned with the original draft.

Passage-level heuristics (`AGGREGATE_RULES`) are separate: dash density and
mechanical ordinal chains only fire when a threshold is met, and report the
first match plus the total count.

### Severity model

| Severity | Meaning | Examples |
|---|---|---|
| `high` | likely a leftover from the drafting process | chatbot closers, unfilled placeholders |
| `medium` | strong template or promotional signal | stock opener, “not just X, but Y”, vague attribution, inflated claims |
| `low` | context-dependent style hint | dash density, broad vocabulary, stock connectors, ordinal scaffolding |

No numeric “AI probability” is computed. A real human can produce every flagged
phrase; a well-edited model draft can avoid all of them. The tool is an
editorial aid, so counts are informative, not a score to optimise.

### Bilingual behavior

`language: auto` estimates the dominant language by CJK and Latin-word counts.
It runs both rule sets when both are meaningfully present, so a Chinese article
quoting an English paragraph still gets English cues. Messages are rendered in
the dominant language. Explicit `zh`/`en` restricts the run.

### Input and output boundaries

- `text` is capped at 100,000 characters per call.
- `language` is an enum; unknown or extra arguments are rejected.
- Per-rule hits are capped at 250 to bound pathological inputs; the formatted
  report defaults to 25 findings while keeping full counts.
- Findings are sorted by severity, then position. Each has a rule id, category,
  severity, line, column, excerpt and a short cue.
- Sentence metrics are approximate: Chinese uses characters, English uses
  words; sentence splitting is punctuation/newline based. CV is population
  standard deviation divided by mean. Metrics are descriptive only and do not
  generate findings by themselves.
- The tool never writes to disk and has no side effects. `isConcurrencySafe`
  returns true. DSH may still log the call and result in session history per
  its normal tool pipeline.

### False positives

Curated cue lists are intentionally conservative, but some legitimate uses will
be flagged:

- “not just X but Y” can correct a real misconception;
- “研究表明” can follow a properly cited study in the previous sentence;
- “landscape”, “leverage” or “赋能” may be normal field vocabulary;
- dashes, ordinals and formal transitions can be deliberate voice choices.

Every message says what to check instead of commanding a deletion. The audit
report's footer carries the same caveat. Tests include clean human-written
samples to guard against obvious over-triggering.

## Security and privacy

- No dependencies, install scripts, dynamic network access, environment read,
  child process, filesystem read during execute, or telemetry.
- Only three runtime modules: `index.js`, `src/audit.js`, `src/rules.js`, and
  `node:fs/promises` read of the two bundled skill files inside the plugin.
- The only write/update operations are maintainer scripts run manually.
- Vendored instructions are treated as data in the repo and pinned by commit;
  the audit masks code and URL content before matching.

## Compatibility

Recommended and tested baseline: DSH `0.3.0-rc.3` on Windows. The package
deliberately does **not** set `engines.dsh`: that field would make DSH reject
other versions solely from a declared range, reducing availability. The version
is therefore documented guidance, not a hard gate.

The package relies on the documented Host plugin form,
`ctx.skills.registerProvider`, `ctx.tools.register` raw ToolDefinition, and
locale/icon manifest conventions. Other DSH versions may work but are untested.
If a future DSH release changes these APIs, verify against that release and
adapt or document the result rather than adding a version gate by default.

## Alternatives considered

| Alternative | Why not the default |
|---|---|
| A project-local `.dsh/skills/` copy | Zero code and useful for a quick trial, but not an installable, discoverable plugin and not global across projects. |
| Configuration-only bundle around a commercial MCP humanizer | Fast to wire, but needs an account, sends text to a third party, adds recurring cost and depends on unverified vendor claims. Kept out of scope so the default plugin is private and free. |
| Reimplementing the full `humanizer-pro` CLI | Much larger rule/corpus surface and a Python dependency; maintenance burden disproportionate for an initial release. Could be an optional companion. |
| A Vale style package | Deterministic and good for English docs, but misses Chinese and needs Vale installed plus YAML rules; less accessible for non-technical users. |
| Many upstream skills plus variants | Catalog clutter, overlapping triggers, inconsistent licenses and quality. Two upstream projects with strong alignment plus one original tool is a better first version. |

## Possible next steps

- Add a rule-override config (disable noisy cues, project glossary) once DSH
  Config API is exercised.
- Add an optional factual-retention diff check between original and revised
  text, with clear limits around single-word fact changes.
- Add screenshot/render verification for the icon in a browser-capable host.
- Add more localisation languages for the audit messages.

These are intentionally not promised in v0.1.1.
