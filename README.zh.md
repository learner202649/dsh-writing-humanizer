# DSH Writing Humanizer

[English](README.md) | 简体中文

一个原生 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 写作插件：帮你把稿子改得更自然、更像作者本人，而不是更像模板。它通过 DSH 的 **Skills** 注册两个编辑技能（中文、英文），通过 **Tools** 注册一个纯本地的确定性写作筛查工具。

> **状态：** v0.1.1，已在维护者的 Windows 环境、DSH `0.3.0-rc.3` 上实际验证：通过插件管理器安装本地 bundle，两个技能都出现在会话技能目录中，`writing-humanizer-zh` 通过 `skill` 工具成功加载，模型智能体也成功调用了 `writing_audit`。22 项自动化测试全部通过。图标渲染尚未目视验证。源码已发布在 [learner202649/dsh-writing-humanizer](https://github.com/learner202649/dsh-writing-humanizer)，目前还没有 npm 发布。详见 [docs/VERIFICATION.md](docs/VERIFICATION.md)。

## 它提供什么

| 能力 | 名称 | 作用 |
|---|---|---|
| 中文编辑技能 | `writing-humanizer-zh` | 清理中文草稿里的空话、重复、公式化对比、宣传腔和聊天机器人残句；保留事实、确定程度与作者声音。改写自 [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh)。 |
| 英文编辑技能 | `writing-humanizer-en` | 按英文写作模式清单改写，使其像作者本人写的，同时明确哪些内容必须保护。改写自 [blader/humanizer](https://github.com/blader/humanizer)。 |
| 本地筛查工具 | `writing_audit` | 扫描中文或英文草稿中的候选 AI 文风词句、占位符和聊天残渣，给出行列位置、简单句长指标和简短的修改提示。纯本地文本处理，零运行时依赖。 |

技能由 DSH 的 Skills 注册表加载，`writing_audit` 由 DSH 的 Tools 注册表加载。插件**不发网络请求、没有安装脚本、没有第三方运行时依赖**。技能提供方会按需读取包内的两个 `SKILL.md` 文件；审计工具本身在执行时不读文件。

## 复用工具与来源

| 插件内组件 | 复用的来源 | 固定版本 | 许可 | 复用方式与改动 |
|---|---|---|---|---|
| `writing-humanizer-zh` 中文技能 | [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh) | commit `f4518a8eab97b8bfebc66a89d34320a89bef6930` | MIT © 2026 歸藏 | 复用上游的中文编辑指导。仅替换用于 DSH 注册的 YAML front matter，正文保持原样。 |
| `writing-humanizer-en` 英文技能 | [blader/humanizer](https://github.com/blader/humanizer) | commit `a7d8ee075f06e624024beac0d4485b179a5e16ab` | MIT © 2025 Siqi Chen | 复用上游的英文编辑指导（v5.0.0）。仅替换 YAML front matter，正文保持原样。 |
| `writing_audit` 筛查工具 | 本项目原创 | v0.1.1 | MIT | 扫描器、提示词表、指标与报告格式化均为原创；没有复制或依赖其他 humanizer 或 AI 检测器。 |

插件运行在 DeepSeek Harness 上，使用其公开的 Skills / Tools API；本仓库不包含 DSH 源码。最初调研提到的其他工具——Stop Slop、harshaneel/humanize、humanizer-pro、Vale、ai-tells、textlint、LanguageTool、dislop、Undetectable AI、StealthGPT、GPTHuman 等——**没有**被打包、设为依赖或调用。上游 Humanizer-zh 文件内的“来源”一节提到 blader/humanizer v3.0.0、Humanizer-zh PR 39、Stop Slop、Wikipedia: Signs of AI writing；这些属于上游鸣谢，并非本插件另外打包的组件。

完整来源清单与复用范围见 [docs/SOURCES.md](docs/SOURCES.md)；许可证副本与声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 环境要求

- **推荐并已验证：** DeepSeek Harness `0.3.0-rc.3`。这是经过实测的基线，不是硬性门槛：本包刻意不设置 `engines.dsh`，因此 DSH 不会仅因版本声明而拒绝其他版本。其他 DSH 版本可能可用，但尚未测试。
- Node.js 20+ 只用于本地开发和测试；正常使用由 DSH 自带运行时提供。

## 安装

### DSH Desktop（本地目录）

1. 克隆或下载本仓库；包含 `package.json` 的目录就是插件包。

   ```sh
   git clone https://github.com/learner202649/dsh-writing-humanizer.git
   ```

2. 在 DSH 打开 **Plugins（插件）**，选择 **Add plugin / 添加插件**（或同等的本地目录安装入口），选中这个目录。
3. 确认 bundle 行 `writing-humanizer` 已启用。已打开的会话可能在下一步获取到新技能；如果没有，请新开一个会话。

DSH 官方文档有[打包与安装插件的说明](https://deepseek-harness.github.io/deepseek-harness/develop/basic/publish.md)。本插件尚未发布到 npm，请选择本地目录。

安装后，插件应显示为 **写作润色（去 AI 味）** / **Writing humanizer**，工具列表中应包含 `writing_audit`。

### 快速验证

```text
请用 writing-humanizer-zh 润色下面这段中文，保留事实和原作者的评论语气，不新增信息：
……
```

也可以直接调用技能名：

```text
/writing-humanizer-zh 帮我把这段改得自然一些，保留所有数字和引用。
```

英文：

```text
/writing-humanizer-en Edit this paragraph. Keep the meaning and my voice; explain only the edits that matter.
```

先看看筛查工具：

```text
先用 writing_audit 检查下面这段，再按 high / medium 的发现修改；不要为了显得像人而编造细节：
……
```

## 两个技能怎么工作

它们把编辑当作手艺，而不是“隐藏 AI 痕迹”。

- **Humanizer-zh** 先强调四件事：保留信息与确定程度；遵守用户指定的编辑范围和文体；匹配作者声音；只修改确实存在的表达问题。模式清单是检查线索，不是词语黑名单；正式、学术和技术文体应保留其必要的正式程度。
- **Humanizer（英文）** 从读者出发，先说明哪些内容必须保护（引文、主张、归因、姓名、日期、数字、比较、行动），再处理公式化对比、夸张宣传、模型爱用词、自动升华和聊天残渣等模式。没有问题时返回原文。

两者都不是作者身份检测器，也都要求模型不要为了“像人”而编造经历、数据、引用或测量结果。

## `writing_audit` 工具

### 何时使用

让智能体在交付草稿前、或改写完成后调用 `writing_audit`。它只返回修改线索；**不会改文件，也不会重写文本**。

### 输入

```json
{
  "text": "在当今这个快速发展的时代，……",
  "language": "auto"
}
```

- `text`（必填）：最多 100,000 字符；更长的文档请分段审查。
- `language`（可选）：`auto`（默认）、`zh`、`en`。`auto` 按主要语言生成报告；真正双语混排时会同时运行两套规则。

### 输出示例（节选）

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

### 它检查什么

- **聊天残渣**：如 “As an AI language model”、“I hope this helps”、“希望以上内容对你有所帮助”。
- **未完成占位符**：`[TODO]`、`[Company Name]`、`待补充` 等。
- **套话与公式化开头**：万能开场、固定过渡、机械的“首先 / 其次 / 最后”、对比公式、套路化结尾。
- **宣传腔**：空泛的重要性、升华与营销词。
- **模糊归因**：“专家说”“研究表明”“有研究表明”但后面没有可核对来源。
- **词汇候选**：模型腔里常见的英文词和中文行业黑话。有些词在正确领域完全正常；它们是提示，不是判决。
- **标点与节奏线索**：破折号密度、近似句长变异系数。

每条发现包含 `high` / `medium` / `low` 严重级别、规则 ID、类别以及从 1 开始计数的行、列。默认最多显示 25 条（库 API 可调整），但计数包含全部命中。围栏代码块、行内代码和裸 URL 会被忽略，且行号仍对应原文。

### 它不做什么

- 不给“AI 概率”、人类分数或作者身份结论。
- 不保证通过 GPTZero、Turnitin、Originality.ai、知网 AIGC、腾讯朱雀等任何检测器；这些分数作为作者身份证据并不可靠，也不是本项目目标。
- 不是语法检查、事实核查、查重或自动改写工具。
- 中英文规则都是人工整理的启发式，不可能穷尽，也会误伤有意为之的风格与领域术语。

## 推荐工作流

1. 用你真正掌握的具体事实写初稿或生成初稿。
2. 跑一次 `writing_audit`：先修 `high`（占位符、聊天残渣），再结合语境看 `medium` 和 `low`。
3. 对需要重写的段落调用 `writing-humanizer-zh` 或 `writing-humanizer-en`。
4. 对照原文检查数字、日期、人名、链接、引文、否定、条件、不确定性和归因。
5. 朗读一遍。如果某处修改让文字更不准确或更不像原作者，就改回去。第二次审计是可选项，不是要打到零分的 KPI。

学术、职业或公开发表场景请遵守适用的 AI 使用和披露规定。本插件的目标是写得更好，不是掩盖作者是谁。

## 隐私与安全

- **无网络请求**：插件自身不拉取任何内容；规则和技能都是本地文件。
- **只读取、不执行草稿文本**：`writing_audit` 只做正则扫描和算术；没有文件系统、网络、子进程、凭据或环境变量访问，也不自行持久化日志。
- **DSH 会话历史仍然生效**：与任何 DSH 工具调用一样，参数和结果（包括交给它审查的文本）可能被记入会话日志。加载的技能会成为模型上下文的一部分，按正常方式发送给你配置的模型服务商。
- **可审阅的小面积**：无运行时依赖、无安装脚本、无混淆代码。仓库是普通 ESM JavaScript、Markdown、JSON、SVG 和一个可选 Python 维护脚本。
- **上游技能固定在 commit**：保留 MIT 许可证，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 开发与测试

```sh
# Node 20+；无需安装依赖
npm test

# 需要有意更新上游技能版本时再运行
python scripts/update-upstream-skills.py
```

`npm test` 通过进程内的 `node:test` 运行器（`test/run.js`）执行，因此即使沙箱禁止子进程也能运行。测试覆盖审计规则与边界、用伪 DSH 上下文验证插件注册、技能内容、打包元数据、上游许可证与图标结构。

## 目录结构

```text
.
├── index.js                         # DSH Host 插件：注册技能和工具
├── cordis.patch.yml                 # bundle 行：id writing-humanizer
├── src/
│   ├── audit.js                     # 扫描、指标、格式化（纯函数）
│   └── rules.js                     # 中英文线索与启发式
├── skills/
│   ├── writing-humanizer-zh/        # 上游正文 + 许可证 + 来源记录
│   └── writing-humanizer-en/
├── locale/{en,zh}.json              # 插件管理器的显示元数据
├── icon.svg                         # 原创羽毛笔/叶片图标
├── test/                            # node:test 单元、打包与插件测试
├── docs/                            # 设计与发布说明
├── scripts/update-upstream-skills.py
├── THIRD_PARTY_NOTICES.md
└── package.json
```

设计理由见 [docs/DESIGN.md](docs/DESIGN.md)，实际验证记录见 [docs/VERIFICATION.md](docs/VERIFICATION.md)，GitHub / npm 发布检查表见 [docs/PUBLISHING.md](docs/PUBLISHING.md)。

## 致谢与许可

本项目采用 [MIT License](LICENSE)。

内置技能来自：

- [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh)，MIT，© 2026 歸藏，固定于 `f4518a8eab97`。
- [blader/humanizer](https://github.com/blader/humanizer)，MIT，© 2025 Siqi Chen，固定于 `a7d8ee075f06`。

只替换了用于 DSH 技能注册的 YAML front matter，正文保持原样。其余代码、测试、规则列表、本地化、图标和文档均为本项目原创。详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
