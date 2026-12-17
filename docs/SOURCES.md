# Reused tools and sources / 复用工具与来源

记录日期：2026-12-17。范围：`dsh-writing-humanizer` v0.1.1 中实际分发、依赖或调用的第三方内容。

This file records exactly which third-party work is bundled, depended on, or
called by `dsh-writing-humanizer` v0.1.1.

## 1. 实际复用的内容

| 插件组件 | 上游项目 | 固定 commit | 许可证 | 仓库中的文件 | 改动 |
|---|---|---|---|---|---|
| `writing-humanizer-zh` 技能 | [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh) | `f4518a8eab97b8bfebc66a89d34320a89bef6930` | MIT，© 2026 歸藏 | `skills/writing-humanizer-zh/SKILL.md`、`LICENSE`、`UPSTREAM.json` | 只替换 YAML front matter（技能名改为 `writing-humanizer-zh`，补 DSH/来源字段）；说明正文逐字保留 |
| `writing-humanizer-en` 技能 | [blader/humanizer](https://github.com/blader/humanizer) | `a7d8ee075f06e624024beac0d4485b179a5e16ab` | MIT，© 2025 Siqi Chen | `skills/writing-humanizer-en/SKILL.md`、`LICENSE`、`UPSTREAM.json` | 只替换 YAML front matter（技能名改为 `writing-humanizer-en`，补 DSH/来源字段）；说明正文逐字保留 |
| `writing_audit` 工具 | 本项目原创 | v0.1.1 | MIT | `src/audit.js`、`src/rules.js`、`index.js` | 无第三方代码；规则、扫描、指标和格式化均为原创 |

### 1.1 op7418/Humanizer-zh（中文技能来源）

- 上游仓库：<https://github.com/op7418/Humanizer-zh>
- 上游许可证：MIT，Copyright (c) 2026 歸藏；许可证原文保存在
  `skills/writing-humanizer-zh/LICENSE`。
- 我们使用该 commit 的 `SKILL.md` 正文。按原始换行归一后的正文 SHA-256 记录在
  `skills/writing-humanizer-zh/UPSTREAM.json`（`bodySha256`）。
- 上游文件自己的“来源”一节提到它参考了 blader/humanizer v3.0.0、
  Humanizer-zh PR 39、hardikpandya/stop-slop 和
  Wikipedia: Signs of AI writing。这些是上游文件的鸣谢；本仓库没有另外复制
  Stop Slop 或其他项目的文件。
- 上游项目还包含 README、tests 等；本仓库**只**再分发它的 `SKILL.md` 正文和
  `LICENSE`，没有整体复制其仓库。

### 1.2 blader/humanizer（英文技能来源）

- 上游仓库：<https://github.com/blader/humanizer>
- 上游许可证：MIT，Copyright (c) 2025 Siqi Chen；许可证原文保存在
  `skills/writing-humanizer-en/LICENSE`。
- 我们使用该 commit 的 `SKILL.md` 正文（其元数据标注版本 `5.0.0`）。正文
  SHA-256 记录在 `skills/writing-humanizer-en/UPSTREAM.json`（`bodySha256`）。
- 上游文件末尾的来源说明提到 Wikipedia 的 Signs of AI writing 页面及两篇
  研究文献；这些是上游作者的参考来源，不是本插件额外打包的组件。
- 本仓库只再分发其 `SKILL.md` 正文和 `LICENSE`，没有复制它的 scripts、tests
  或其他仓库文件。

### 1.3 本项目原创部分

- `index.js`：DSH Host 插件入口，通过公开的 `ctx.skills.registerProvider` 和
  `ctx.tools.register` 注册能力，不含复制自 DSH 的代码。
- `writing_audit` 及其规则、提示文案、统计指标、报告格式：原创。它只依赖 Node
  内置模块，不调用或复制任何商业 humanizer、Vale/ai-tells、textlint、
  LanguageTool、dislop 等工具。
- 测试、locale、图标、文档：原创。

## 2. 明确没有复用或打包的工具

以下名称出现在前期调研或上游鸣谢中，但 **不是** 本插件的依赖、子模块、
大模型工具调用或运行时服务：

| 工具/项目 | 与本插件的关系 |
|---|---|
| hardikpandya/stop-slop | 仅在 Humanizer-zh 上游文件的来源鸣谢中出现；本仓库未复制其文件，未安装、未调用 |
| harshaneel/humanize、humanizer-pro、Aboudjem/humanizer-skill | 未复制、未依赖、未调用 |
| Vale、tbhb/vale-ai-tells、textlint、LanguageTool、dislop | 未复制、未依赖、未调用；`writing_audit` 是其替代性的本地原创筛查工具，不是它们的封装 |
| Undetectable AI、StealthGPT、GPTHuman 的 MCP/API | 未集成、未配置、未调用；插件不发网络请求 |
| HIX Bypass、Netus AI、QuillBot、Wordtune、Grammarly | 未集成、未调用 |
| DeepSeek Harness（DSH） | 宿主平台；本插件只调用其公开扩展 API，不再分发 DSH 源码 |

## 3. 如何验证来源和更新

- 上游版本通过 `scripts/update-upstream-skills.py` 中固定的 commit 拉取，而不是
  跟随 `main`。
- 每个技能目录的 `UPSTREAM.json` 记录仓库、commit、许可证正文/成品 SHA-256。
- `test/package.test.js` 会检查两个技能目录都带 `LICENSE` 和 `UPSTREAM.json`，
  并检查项目级 `THIRD_PARTY_NOTICES.md` 与 `LICENSE`。
- 完整许可证与 third-party 声明见仓库根目录 `THIRD_PARTY_NOTICES.md` 与各技能
  目录的 `LICENSE`。

## 4. English quick summary

The plugin bundles two MIT-licensed upstream skill bodies:

1. `writing-humanizer-zh` — from **op7418/Humanizer-zh** at commit
   `f4518a8eab97b8bfebc66a89d34320a89bef6930`, © 2026 歸藏.
2. `writing-humanizer-en` — from **blader/humanizer** at commit
   `a7d8ee075f06e624024beac0d4485b179a5e16ab`, © 2025 Siqi Chen.

For both, only the YAML front matter was replaced; the instructional body is
kept verbatim, with licence copies stored beside each skill. Everything else
(DSH Host glue, `writing_audit`, rule lists, tests, locales, icon and docs) is
original work under this repository's MIT licence. No other tool mentioned in
the research — including Stop Slop, humanizer-pro, Vale, ai-tells, textlint,
LanguageTool, dislop or the commercial humanizer services — is bundled,
depended on or called. DSH is the host platform; no DSH source is
redistributed.
