# 按需读取的 skill 与程序化输出

> **2026-12-12 更新：** 下文记录前几轮的设计和验收标准。新版不再要求写每页前先读一份路线指南。先读 `SKILL.md`，按需查组件写法、内容组织、排版或排错。见[现行读取规则](../reference.zh-CN.md#skill-路线指南与渲染输出)。

目标：每次出页时模型读的 token 明显减少，写的 token 不增加，页面质量不下降。
依据：bench/README.md「Fork vs upstream (2026-12)」——每次出页读 `SKILL.md` 约 7,800 token（o200k_base），写草稿约 440 token，读占九成以上。

## 1. 拆分：核心 + 路线指南

`SKILL.md` 只留每次都要的内容，目标 ≤ 3,500 token（o200k_base），其余按需读取。

核心保留（全部压缩改写，不逐段照搬）：

- 第 0 节设置入口（一句，指向 `references/settings.md`）。
- 何时出页、内部汇报不出页、常开模式：保留全部规则，压缩措辞。
- 工作流：`raa` 的调用方式和非 Claude Code 宿主替换 `${CLAUDE_SKILL_DIR}` 的规则（压缩，保留「不要把路径存进 shell 变量」和 `test -f` 检查）；一个 heredoc 示例；读输出的要点（`✓`、`✗` 与 `draft:`、`code`/`STE` 警告、`--replace`、清理/更新提示不自行执行）；回复规则改为「照抄 CLI 打印的 `reply:` 行」（见第 2 节）；`patch` 一句加 `raa help patch`。
- 草稿格式速查：frontmatter 键与 panel 写法，压缩。
- 通用组件的一行写法：Markdown 表格与状态词、`callout`、`kv`、`{fold}`、`{tabs}`、代码块（含 `src=`/`lines=`）、图片、数学。
- **路线表**：每条路线一行「适用的回答 → 要读的文件」。规则：写草稿前读且只读一份最贴近的路线指南；回答横跨两类时最多读两份；路线里没有的组件用 `raa help <组件>` 查。
- 「说少点」原则保留 5–7 条要点；逐条检查细则删掉（CLI 警告自带修改建议）。
- 用户粘贴页面回复（`# Re:` 开头）时读 `references/reply.md`（原第 5 节整体移入）。
- 视频一句，指向 `references/video.md`（不变）。

路线指南放在 `references/routes/`，每份 ≤ 1,200 token，内容是该路线用到的组件的写法行（取自原第 4 节表格）和相关的选用规则：

| 路线 | 适用的回答 | 组件 |
|---|---|---|
| `explain` | 原理、流程、协议、生命周期、层级、演进 | flow、state、sequence、tree、timeline、steps、explorer（`raa help explorer`） |
| `compare` | 方案对比、取舍、选型、需要用户拍板 | compare、带状态词的表格、ask、stats、kv |
| `review` | 代码审查、排查、诊断、找原因 | 引用代码 `src=`、diff、review、annot、带 risk 的表格、任务清单与标签 |
| `report` | 数据、指标、进度、周报、发布小结 | stats、chart、limits、表格 sort/filter、任务清单与标签、timeline |
| `plan` | 计划、重构、PR 摘要、接口与数据模型 | flow/state/tree/er/api 的 `+ - ~` 变更标记、er、class、api、diff、任务清单 |

解释仓库结构的已有 `references/codebase.md` 视为第六条路线，入口放进路线表。

**单一来源**：组件写法行只维护一处，路线指南里的同一行必须与它逐字一致——由构建脚本生成，或用测试比对，二选一，倾向生成。原第 4 节的完整选用规则拆分到对应路线，不丢规则；拆分后每条原规则都能在核心或某份路线指南里找到。

## 2. 输出端交给程序

1. **机械问题自动修正**：只修有唯一正确答案的问题，例如 chart / limits / stats 数字里的千分位逗号，STE 词表里一对一替换的啰嗦词（`utilize` → `use`、`进行优化` → `优化`）。修正后照常出页，页面里保存的源稿是修正后的版本，CLI 每处打印一行 `fixed: L<行> <原文> → <新文>`。需要判断的问题仍按原样报错或警告。范围在实现时列清单写进 `raa help format`。
2. **CLI 给出回复链接行**：`✓` 之后打印一行 `reply: <链接>`，内容就是该宿主应写在回复最后一行的链接（`raa serve` 的 `link:`、DeepSeek Harness 的带尖括号路径链接、其他宿主的 `file://` 链接）。宿主识别用环境变量和已有判断，识别不了用 `file://`。只在对应宿主上才需要的动作（DeepSeek Harness 调 `present`、Codex 调 `open_in_codex`）也由 CLI 在识别到该宿主时打印一行 `next:` 提示。`SKILL.md` 里各宿主的链接格式段落删除，只留「把 `reply:` 行放在回复最后一行；有 `next:` 行就照做」。
3. **精简常驻描述**：frontmatter 的 `description` 压到 ≤ 400 字符，保留触发要点：解释原理/流程/架构、对比取舍、审查诊断、表格/步骤类答案、「画个图/没看懂/讲讲原理」、视频、设置。

## 3. Acceptance

- Measure with the five fixed questions in the lean-skill benchmark. Each session reads only its assigned skill, its chosen references, and the corresponding CLI help. Count each actual instruction artifact and help output once with `o200k_base`.
- Mean input must fall at least 40% from before.
- For draft output, take the median of three independent samples per question, then take the arithmetic mean across the five question medians. Use the same method before and after. The after mean must not exceed the before mean by more than 10%.
- Across all included samples, the first-render success rate must not fall from before. Record every render round and every excluded session, with the reason.
- Observe the distinct component kinds; their count is not a pass condition.
- Record three content checks for every draft in its `rubric` field:
  - **Structure fits:** at least one central structure fits the question. Use a sequence or state diagram for a protocol, a comparison table or cards for a comparison, and code with review notes or a findings table for a review.
  - **Complete answer:** address the question. Comparisons give a recommendation and when the other option fits. Reviews identify the main faults and give a short, actionable fix or check.
  - **No cross-component repetition:** do not repeat the same takeaway in a table, cards and a flow diagram.
- Compare `npm run snapshot` against `7414b4c`. Existing example pages must show zero differences.

### Decision record — 2026-12-11

Start again from `7414b4c`; do not merge the second-round branch. Its guidance led some answers to restate one takeaway in the lead, cards, and a flow diagram, and mean draft output rose 24.88%. Two earlier five-question runs with the same skill also averaged 436.2 and 381.0 output tokens, a spread of about 14% relative to the smaller mean. A single draw per question cannot settle a 10% threshold. Use three independent draws and per-question medians. Keep the component count for inspection, not as a quota: the rubric checks relevance, completeness, and repetition instead.
