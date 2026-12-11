# Fork 设计：Claude artifact 风格 + 省 token

本仓库是 QingYunA/answer-me-with-html 的私有 fork（上游 remote 名 `upstream`）。目标：页面的视觉、排版、动效和组件向 Anthropic 的 HTML artifact 示例看齐，同时保持本工具的核心原则——**模型只写简短的 Markdown 草稿，所有样式、布局、交互由 CLI 生成**。

视觉参考（公开仓库，开发时请克隆对照）：https://github.com/anthropics/html-effectiveness ，下文用编号指文件，如「#11」= `11-status-report.html`。在线版：https://thariqs.github.io/html-effectiveness/

## 0. 硬约束（所有改动都要满足）

1. **草稿要短**：每种新语法写一个条目只要一行；不新增必填 frontmatter；草稿里不需要写任何 HTML/CSS/JS。
2. **SKILL.md 增量小**：`skills/answer-me-with-html/SKILL.md` 每次都会被模型读入。新组件在第 4 节表格里各占一行，其他章节合计最多再加 3 行；SKILL.md 总增量不超过 1.5 KB。完整语法放进 `am help <组件>`。
3. **不破坏现有草稿**：现有语法、组件、主题、模板行为不变；其他内置主题（blueprint/shadcn/paper）仍可在页面右上角切换，并且新组件在它们下面也要正常显示（用它们的颜色变量）。
4. **单文件、离线、CSP**：不引入外链字体、CDN、`@import`；新增脚本只在页面用到对应组件时才嵌入（参照 `image-lightbox` 的做法）；遵守现有 CSP。
5. **报错风格一致**：每种新语法的错误都给 `✗ L<行号> …` 和 `Correct example:`，和现有组件一样一次列出全部错误。
6. **打印/导出/回复不坏**：打印和 PNG/PDF 导出时折叠段落全部展开、标签页内容依次全部显示、动效关闭；Remark/Reply/`#am-source`/`am patch` 照常工作。
7. 遵守 `CONTRIBUTING.md` 里的主题与组件规则（主题一文件、`THEME_SELECTORS` 只增不删、颜色 token 不增必填项等）。

## 1. 内置 `claude` 主题并设为默认

- 新文件 `src/themes/claude.js`，登记到 `src/themes/registry.js`，scope 为 `page`（视频仍按原逻辑）。
- 颜色 token 以 `docs/fork/claude-theme-prototype.json` 为起点（已通过 `am theme check`，浅色/深色对比度达标）。调色板来自参考页：ivory `#FAF9F5`、slate `#141413`、clay `#D97757`（文字用加深的 `#A9522F` 以满足 4.5:1）、oat `#E3DACC`、olive `#788C5D`、rust `#B04A3F`、gray `#F0EEE6/#D1CFC5/#87867F/#3D3D3A`。深色模式用 Claude 深色：底 `#262624`、卡片 `#30302E`。
- 字体：标题 `ui-serif, Georgia, "Times New Roman"` + 中日文衬线回退（`"Noto Serif SC", "Source Han Serif SC", "Songti SC"`）再回退到 `"Microsoft YaHei"`；正文 `system-ui` 系；代码 `ui-monospace` 系。不嵌入网络字体。
- **默认**：`theme: auto` 对页面一律选 `claude`（`pickTheme`），视频不变。`am config` 的 theme 说明、`am list`、`docs/reference*.md`、README 中关于 auto 的描述同步更新。

## 2. 排版（claude 主题下）

参考 #11、#14、#04、#17。

- 页面：上留白约 56px；`doc` 正文栏宽约 760–860px；`sheet` 最大宽约 1180px；正文 15px/1.6，正文色 `#3D3D3A`，标题色 slate。
- 页头：h1 衬线 500 字重、32–38px、`letter-spacing:-0.01em`。新增可选 frontmatter `eyebrow:`（如 `eyebrow: Research · acme/api`），显示在 h1 上方：等宽 11px、大写、`letter-spacing:.08em`、灰色（#14 的 `.eyebrow`）。其余 meta 行也用这种等宽小字样式。
- lead（第一段）：TL;DR 卡片——白底、1.5px 灰边、左侧 3px clay 竖条、10px 圆角（#14 `.tldr`）。
- `doc` 模板：**章节不套卡片框**。h2 衬线 22–24px，下方 1px 分隔线（#11 `h2 + hr.rule`）；面板字母 ID 弱化为小号等宽灰字。目录栏：默认放左侧、sticky，标题为等宽大写小字，条目带 2px 左边线，当前章节边线变 slate（#14 `nav`）。
- `sheet` 模板：保持卡片网格，卡片白底、1.5px `#D1CFC5` 边、12px 圆角、无阴影；卡片头透明，h2 衬线（与原型一致）。
- 表格：白底卡片、1.5px 边、12px 圆角、`overflow:hidden`；表头 `#F0EEE6` 底、11px 大写、`letter-spacing:.06em`、灰色；行间 1px `#F0EEE6`；不要斑马纹；hover 行底色 ivory（#11 `table.shipped`）。
- 代码块：白底卡片；头部 `#F0EEE6` 底，等宽文件路径；语法高亮配色：关键字 clay、字符串 olive、数字/常量 琥珀色、注释灰、函数名 slate 加粗（#04、#17 的 `.kw .fn .str .cm`）。
- callout：oat 淡底（`rgba(227,218,204,.35)`）+ oat 边 + 10px 圆角，标题前用 clay 色符号（#14 `.callout`）；ok/warn/err 各用 olive/琥珀/rust 的同类处理。
- 无序列表：圆点换成 7px、2px 圆角的 clay 小方块（#11 `.highlights li::before`）。
- 链接：clay 色，hover 时出现点状下划线。
- 图表：系列色以原型为准；`chart` 中用 `*` 高亮的行用 clay，其余行用 oat（#11 velocity 图的做法）。流程图/状态图等节点用原型里的 diagram token。

## 3. 动效（克制，参考 #03 #04 #14 #19）

- 卡片、按钮、表格行、标签页、对比卡：`border-color/background/box-shadow` 过渡 120–160ms `ease`。
- 折叠段落：箭头 `▸` 旋转 90°（120ms）；展开内容高度过渡约 180ms（支持 `interpolate-size`/`::details-content` 的浏览器用它，不支持时直接展开，不写复杂 JS）。
- 标签页切换：内容淡入 120ms。
- 不做页面进入动画。`prefers-reduced-motion: reduce`、打印、导出时全部动效关闭。

## 4. 新组件和新语法

每项都要：解析 + 渲染 + 错误提示 + `am help` 条目 + `am list` 一行 + 测试；在所有内置主题下可用，claude 主题下按参考页样式。

### 4.1 报告类

**`stats` 统计数字卡**（#11 `.stat-card`，#09）

````
```stats
14 | PRs merged | +3 vs wk10
6 | Deploys | ±0
*1 | Incidents | SEV-2 · 47m
3 | Flaky tests fixed | suite now 99.1%
```
````

- 每行 `[*]值 | 标签 [| 小注]`，1–6 行；值是短字符串（可带单位，如 `255ms`）。`*` 表示需要注意：卡片左侧 4px clay 竖条。
- 小注以 `+`/`↑` 开头显示 olive，以 `-`/`−`/`↓` 开头显示 rust，其他灰色；行尾可加 `{ok}`/`{warn}`/`{err}` 显式指定颜色（覆盖自动判断）。
- 样式：数值衬线 40–44px、标签 12px 大写灰色、小注等宽 11px；卡片网格自动换行（宽屏一行 4 个，窄屏 2 个）。

**任务清单**（#12 action items）：用 GFM 任务列表，不新开围栏。

```
- [ ] Add pool-limit validation | Devon | Mar 21
- [x] Roll back config | Mira
```

- `- [ ]` / `- [x]` 后的文字里，用 ` | ` 分出的第 2、3 段渲染为负责人、截止日（右侧灰色小字）。已完成项文字变灰。
- 页面上复选框可点击切换（只是视觉），状态不需要持久化。

**行内标签与风险点**（#11 `.risk-dot`，#06 `.chip`）

- 任意 Markdown 文本（含表格）中 `[[文字]]` 渲染为胶囊标签；`[[文字|ok]]`、`|warn`、`|err`、`|accent` 指定颜色。
- 表格单元格整格写 `risk:low` / `risk:med` / `risk:high`（后面可跟文字）渲染为圆点 + 本地化文字（olive / clay / rust）。保留现有 ok/no/warn 状态词行为。

### 4.2 阅读类

**折叠段落 `{fold}`**（#04 `.step`、#14 `details`、#17 `.file`）

```
### Token bucket refill {fold where="src/limiter.ts:40-62"}
内容……直到下一个 ### 或 ##
### Burst handling {fold open}
```

- 面板内 `###` 标题带 `{fold}` 时，标题到下一个 `###`/`##` 之间的内容放进 `<details>`；`open` 表示默认展开；`where=` 显示在标题行右侧，等宽小字灰色。
- 内容可包含任何组件。`explorer` 模板里 `###` 的现有含义不变（该模板中忽略 `{fold}` 或报错，选一种并写进 help）。
- 样式：白底卡片、1.5px 边、10px 圆角，标题衬线 16px，前面 clay 色 `▸`。

**标签页 `{tabs}` / `{tab}`**（#14 `.tabs`，以及博客里 Overview / API / Rollout 的规格页）

两种写法：

1. 连续 2–6 个代码块后单独一行 `{tabs}`，把它们合成一个标签组；标签名取 `title=`，没有则取 `src=` 的文件名，再没有则取语言名（与 `{table sort}` 的写法一致）。
2. 面板内连续的 `### 名称 {tab}` 小节合成一个标签组，标签名就是 `###` 标题，内容可含任何组件。

- 无障碍：WAI-ARIA tabs（`role=tablist/tab/tabpanel`，左右方向键切换）。无脚本、打印、导出时所有内容依次显示，每段前带标签名。
- 样式：标签栏 `#F0EEE6` 底、等宽 12px；当前标签白底、底部 2px clay。

### 4.3 方案与审查类

**`compare` 方案对比卡**（#01 `.approach`、#02 `.artboard`，博客 FIG B）

````
```compare
A · Inline setTimeout
Smallest diff, but timers leak.
+ No new code
- Leaks on unmount
* B · useDebounce hook | 推荐
+ Reusable
+ Cancels in-flight requests
- One more hook
C · Server-side throttle
~ Needs backend deploy
```
````

- 顶格行是一个方案的标题，`*` 开头表示推荐（clay 边框 + 本地化的「推荐/Recommended」徽标），`| 文字` 是可选标签；后面 `+ ` 优点（olive ✓）、`- ` 缺点（rust ✗）、`~ ` 中性说明（灰 •），其他行是描述（Markdown）。
- 一个方案下可以缩进一个 `:::<语言>` … `:::` 代码块，或 `:::flow` 等组件预览（写法与 `ask` 选项预览一致）。
- 2–4 个方案并排、等高；窄屏堆叠。

**`review` 代码审查旁注**（#03、博客 FIG C）

````
```diff file=lib/session.ts
@@ -10,6 +10,8 @@
...
```
```review
12 blocking: Refresh races with logout
18-20 nit: Rename ttl to ttlMs
31 nice: Good use of AbortController
40 question: Why 3 retries?
```
````

- 紧跟在同一面板内的 diff 块或代码块之后；行号对 diff 是新文件一侧的行号（与 `hl=` 相同规则），对 `src=`/`start=` 代码块是文件行号。
- 级别：`blocking`（rust）、`nit`（灰/琥珀）、`nice`（olive）、`question`（clay）。行号不在块内、级别拼错都要报错并给正确示例。
- 宽屏：注释放在代码右侧旁栏，与首行对齐，对应行左侧加该级别颜色的竖条；窄屏：注释插在对应行下方。面板 meta 自动显示计数，如 `1 blocking · 1 nit`。

## 5. 文档与 skill

- `skills/answer-me-with-html/SKILL.md`：第 3 节 frontmatter 示例加 `eyebrow:`，theme 默认说明改为 claude；第 4 节表格为 `stats`、任务清单/标签、`{fold}`、`{tabs}`、`compare`、`review` 各加一行；遵守 0.2 的体积限制。
- `am help <组件>`、`am help format`、`docs/reference.md` 同步。
- 每次改动后 `npm run build` 重新生成 `skills/answer-me-with-html/scripts/am.mjs`（`test/bundle.test.js` 会检查）。

## 6. 视频（第二轮）

目标：视频画面和播放器看起来与 claude 主题的页面是同一套设计（第 1–3 节的配色、字体、描边、圆角），不再是蓝图图纸风格。现在的样子：蓝图网格底、四周标尺和图框、标题下方「DRAWN / DATE / SCENES / DURATION」图签表、黑色播放器栏。

- **主题与默认**：`src/themes/claude.js` 的 scope 加上 `video`，在同一个文件里加 `video` 段（写法参照 `blueprint.js`、`3b1b.js`）。`theme: auto` 的视频也选 claude（`pickTheme` 改为页面和视频都返回 claude）。`theme: blueprint`、`theme: 3b1b`、`theme: shadcn` 照常可选，外观不变。claude 视频默认浅色，`mode: dark` 用 Claude 深色。
- **画面底**：纯色，浅色 ivory `#FAF9F5`，深色 `#262624`；不要网格、标尺、图框（`.amv-sheet`、`.amv-ruler`）。
- **标题卡**：标题用 claude 的衬线标题字体，400–500 字重，约 96px，slate 色；标题上方一条 64×4px 的 clay 短横线；副标题用正文无衬线字体，约 36px，灰色（`--ink-3`）。图签表（`.amv-titleblock`）不显示，换成副标题下方一行等宽小字：18px、大写、`letter-spacing: .08em`、灰色，内容为场景数和时长（如 `3 SCENES · 0:53`），文字走现有的本地化标签。
- **场景标题**：左上角。场景字母用等宽 18px 灰色；标题用衬线 44px slate；下方一条贯穿画面宽度的 1px 分隔线（同页面 h2）。不加卡片框。
- **字幕**：白色卡片（深色为 `#30302E`），1.5px 描边，12px 圆角，左侧 4px clay 竖条（同页面 TL;DR 卡），文字 slate、无衬线、36–40px，不要文字阴影。
- **图表与高亮**：节点、连线、文字沿用 claude 页面的图表颜色；当前讲到的元素（`.amv-hl`）用 clay 描边和淡 clay 填充，`--v-glow` 设为 `none`。
- **播放器**：信箱边（`--v-letterbox`）浅色用 `#F0EEE6`、深色用 `#1F1F1D`。控制栏底色与页面一致（浅色 ivory、深色 `#262624`），1px 分隔线，文字 slate/浅灰；进度条和当前位置用 clay。章节条做成页面上的胶囊标签：等宽 12px、1.5px 描边、全圆角，当前章节 clay 描边。大播放按钮：白底（深色为 `#30302E`）、1.5px 描边、clay 三角。
- **动效**：沿用现有场景切换和高亮节奏，不加新动画。
- **导出**：`--mp4` / `--webm` 导出的画面与播放器里的画面一致。
