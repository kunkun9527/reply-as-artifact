# 按需读取的 skill 与程序化输出

目标：每次出页时模型读的 token 明显减少，写的 token 不增加，页面质量不下降。
依据：bench/README.md「Fork vs upstream (2026-12)」——每次出页读 `SKILL.md` 约 7,800 token（o200k_base），写草稿约 440 token，读占九成以上。

## 1. 拆分：核心 + 路线指南

`SKILL.md` 只留每次都要的内容，目标 ≤ 3,500 token（o200k_base），其余按需读取。

核心保留（全部压缩改写，不逐段照搬）：

- 第 0 节设置入口（一句，指向 `references/settings.md`）。
- 何时出页、内部汇报不出页、常开模式：保留全部规则，压缩措辞。
- 工作流：`am` 的调用方式和非 Claude Code 宿主替换 `${CLAUDE_SKILL_DIR}` 的规则（压缩，保留「不要把路径存进 shell 变量」和 `test -f` 检查）；一个 heredoc 示例；读输出的要点（`✓`、`✗` 与 `draft:`、`code`/`STE` 警告、`--replace`、清理/更新提示不自行执行）；回复规则改为「照抄 CLI 打印的 `reply:` 行」（见第 2 节）；`patch` 一句加 `am help patch`。
- 草稿格式速查：frontmatter 键与 panel 写法，压缩。
- 通用组件的一行写法：Markdown 表格与状态词、`callout`、`kv`、`{fold}`、`{tabs}`、代码块（含 `src=`/`lines=`）、图片、数学。
- **路线表**：每条路线一行「适用的回答 → 要读的文件」。规则：写草稿前读且只读一份最贴近的路线指南；回答横跨两类时最多读两份；路线里没有的组件用 `am help <组件>` 查。
- 「说少点」原则保留 5–7 条要点；逐条检查细则删掉（CLI 警告自带修改建议）。
- 用户粘贴页面回复（`# Re:` 开头）时读 `references/reply.md`（原第 5 节整体移入）。
- 视频一句，指向 `references/video.md`（不变）。

路线指南放在 `references/routes/`，每份 ≤ 1,200 token，内容是该路线用到的组件的写法行（取自原第 4 节表格）和相关的选用规则：

| 路线 | 适用的回答 | 组件 |
|---|---|---|
| `explain` | 原理、流程、协议、生命周期、层级、演进 | flow、state、sequence、tree、timeline、steps、explorer（`am help explorer`） |
| `compare` | 方案对比、取舍、选型、需要用户拍板 | compare、带状态词的表格、ask、stats、kv |
| `review` | 代码审查、排查、诊断、找原因 | 引用代码 `src=`、diff、review、annot、带 risk 的表格、任务清单与标签 |
| `report` | 数据、指标、进度、周报、发布小结 | stats、chart、limits、表格 sort/filter、任务清单与标签、timeline |
| `plan` | 计划、重构、PR 摘要、接口与数据模型 | flow/state/tree/er/api 的 `+ - ~` 变更标记、er、class、api、diff、任务清单 |

解释仓库结构的已有 `references/codebase.md` 视为第六条路线，入口放进路线表。

**单一来源**：组件写法行只维护一处，路线指南里的同一行必须与它逐字一致——由构建脚本生成，或用测试比对，二选一，倾向生成。原第 4 节的完整选用规则拆分到对应路线，不丢规则；拆分后每条原规则都能在核心或某份路线指南里找到。

## 2. 输出端交给程序

1. **机械问题自动修正**：只修有唯一正确答案的问题，例如 chart / limits / stats 数字里的千分位逗号，STE 词表里一对一替换的啰嗦词（`utilize` → `use`、`进行优化` → `优化`）。修正后照常出页，页面里保存的源稿是修正后的版本，CLI 每处打印一行 `fixed: L<行> <原文> → <新文>`。需要判断的问题仍按原样报错或警告。范围在实现时列清单写进 `am help format`。
2. **CLI 给出回复链接行**：`✓` 之后打印一行 `reply: <链接>`，内容就是该宿主应写在回复最后一行的链接（`am serve` 的 `link:`、DeepSeek Harness 的带尖括号路径链接、其他宿主的 `file://` 链接）。宿主识别用环境变量和已有判断，识别不了用 `file://`。只在对应宿主上才需要的动作（DeepSeek Harness 调 `present`、Codex 调 `open_in_codex`）也由 CLI 在识别到该宿主时打印一行 `next:` 提示。`SKILL.md` 里各宿主的链接格式段落删除，只留「把 `reply:` 行放在回复最后一行；有 `next:` 行就照做」。
3. **精简常驻描述**：frontmatter 的 `description` 压到 ≤ 400 字符，保留触发要点：解释原理/流程/架构、对比取舍、审查诊断、表格/步骤类答案、「画个图/没看懂/讲讲原理」、视频、设置。

## 3. 验收

- 测量沿用 bench/README.md「Fork vs upstream (2026-12)」的方法：同样五个题目，每份在只看过说明书和题目的全新会话里生成，o200k_base 计数。两组：before（改动前的 main）与 after（改动后的分支）。输入侧计入该会话实际读过的全部内容（`SKILL.md`、路线指南、references、`am help` 输出）。
- 目标：输入侧平均减少 ≥ 40%；草稿输出平均不增加超过 10%；首次渲染成功率不低于 before；每题用到的组件种类不少于 before。
- 2026-12-11: The follow-up decision relaxes the average draft-output limit from 5% to 10%. The other acceptance targets stay the same.
- 页面 HTML：对现有示例 `npm run snapshot` 零变化（示例草稿不含可自动修正的问题）；出现变化必须逐项说明。
