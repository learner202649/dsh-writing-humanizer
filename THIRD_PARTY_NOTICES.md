# Third-party notices

DSH Writing Humanizer bundles two editing skills, with their YAML front matter
replaced for DSH registration. The instructional bodies are otherwise kept
verbatim from the pinned upstream commits below. Each upstream project is
distributed under the MIT License, and its original license text is included
beside the corresponding skill.

For a complete reuse inventory (including which research-stage tools are
**not** bundled or called), see [docs/SOURCES.md](docs/SOURCES.md).

## writing-humanizer-zh

- **Upstream:** [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh)
- **Pinned commit:** `f4518a8eab97b8bfebc66a89d34320a89bef6930`
- **Forked from:** the English Humanizer by Siqi Chen; see the upstream
  project for its full attribution history.
- **License:** MIT — `Copyright (c) 2026 歸藏`
- **License copy:** [skills/writing-humanizer-zh/LICENSE](skills/writing-humanizer-zh/LICENSE)

## writing-humanizer-en

- **Upstream:** [blader/humanizer](https://github.com/blader/humanizer)
- **Pinned commit:** `a7d8ee075f06e624024beac0d4485b179a5e16ab`
- **License:** MIT — `Copyright (c) 2025 Siqi Chen`
- **License copy:** [skills/writing-humanizer-en/LICENSE](skills/writing-humanizer-en/LICENSE)

## Original work in this repository

The DSH Host plugin glue, the `writing_audit` tool, its rule lists and
heuristics, tests, locales and documentation are original to this project and
are released under the root [MIT LICENSE](LICENSE).

The audit cue lists were informed by generally observed editing patterns in
AI-assisted writing. They are not copied from a detector and do not measure
authorship.

No other third-party tool is bundled, required, or called by this plugin. Names
that appear in the upstream skill's own credits (such as Stop Slop or
Wikipedia: Signs of AI writing) are upstream references, not separately
vendored components in this repository.
