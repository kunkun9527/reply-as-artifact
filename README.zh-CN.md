# Reply as Artifact

[English](README.md)

**值得留下的回答，值得做成一页。**

上线计划能直接评审，方案对比能拿来做决策，代码问题就标在对应行旁边。Reply as Artifact 把 AI 写的 Markdown 草稿变成一页可交互的 HTML，打开就能看、能批注，也能转发。

[安装 skill](#安装) · [浏览示例](#示例) · [查看 Token 对比](#模型少写多少)

![左边是 Markdown 草稿，右边是带图表、流程图和审查旁注的成品](docs/images/readme-hero.svg)

Agent 负责内容，渲染器负责画图和排版，最后打包成一个文件。把文件下载下来，断网也能用浏览器打开。

## 安装

使用 Node.js 20 或更新版本。请使用有权访问本仓库的 GitHub 账号：

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

装好后试着对 Agent 说：**“把这份上线计划做成一页 HTML，标出先发什么、哪些风险会卡住发布。”** 各宿主的配置方法见[安装指南](INSTALL.md)。

## 模型少写多少

**同样六道题，三组各自在隔离会话重跑。** 覆盖普通看板、长文档、架构浏览和字幕视频，另测报告与审查版式。

![三组对照，平均读取和输出 Token。直接写 HTML 104.8 / 1,376.7，上游 8,692.7 / 383.7，本项目 4,521.7 / 399.5](docs/images/readme-token-comparison.svg)

| 做法 | 平均读取 Token | 平均写出 Token | 读写合计 |
| --- | ---: | ---: | ---: |
| 直接写 HTML | 104.8 | 1,376.7 | 1,481.5 |
| 上游原版 skill | 8,692.7 | 383.7 | 9,076.3 |
| **Reply as Artifact** | 4,521.7 | 399.5 | 4,921.2 |

相比上游，本项目**少读 48.0%**，草稿**多写 4.1%**，两者相加**少 45.8%**。相比直接写 HTML，本项目**少写 71.0%**，但首次还要读 skill，所以读写合计仍是直接写的 **3.32 倍**。

读取包括题目、实际读到的说明和命令帮助；写出只算模型写的 HTML 或 Markdown。按 `o200k_base` 统计，不是 Claude 账单，也不把工具渲染出来的 HTML 算成模型输出。[逐题读写数据、18 份样本和验证记录](bench/results/artifact-2026-12/README.md)。

### 换成美元是多少

按 [Claude Opus 5.5 的标准 API 费率](https://www.anthropic.com/claude-opus-5-5)，每百万 Token：**普通输入 $4，输出 $20，写入 5 分钟缓存 $5，命中后读取 $0.20**。每个输出 Token 的单价是普通输入的 **5 倍**。下表用六道题的平均用量估算每次任务的美元成本。

| 做法 | 首次，不用缓存 | 首次，写入缓存 | 续用，可复用输入全命中 |
| --- | ---: | ---: | ---: |
| 直接写 HTML | $0.0280 | $0.0280 | $0.0280 |
| 上游原版 skill | $0.0424 | $0.0510 | $0.0098 |
| **Reply as Artifact** | $0.0261 | $0.0305 | $0.0093 |

即使不走缓存，本项目虽然多读，估算费用仍比直接写 HTML **低约 7%**；可复用输入全命中时，**低约 67%**。续用不是免费：只有未变、未过期且符合条件的[提示前缀](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)按折扣价计费，新输入和新输出照常付费。续用一栏假设实测的说明书和帮助内容全部命中，题目与输出规模不变。这是按实测文本量套用费率，不是 Opus 实跑账单，也没有测实际命中率。[计算方式与假设](bench/results/artifact-2026-12/README.md#illustrative-claude-opus-55-api-cost)。

### 另外两项工作流实测

在新版 CLI 上，组件速查五组请求共读 **4,065 → 611** Token（−85.0%）；改单个面板的三个示例共读 **1,730 → 378**（−78.2%）。这两项只算对应操作的读取量，不算答案输出。[查看按需读取实测](bench/README.md#artifact-workflow-scoped-reads-2026-12)。

## 示例

**[上线报告](examples/workflows/warehouse-rollout.md)。** 关键指标和主图先亮相，风险和行动放在相关决策旁。**[跨文件代码审查](examples/workflows/queue-retry-review.md)。** 摘出两个文件的关键代码，把发现贴到对应行。不必重写草稿就能换成[报告或审查版式](docs/fork/artifact-layouts.md)。

**TCP 讲解。** 用时序图跟着看握手过程，想看细节还能放大。[下载独立 HTML](docs/demo/)或[查看深色截图](docs/images/readme-page-dark-zh.png)。

![TCP 讲解成品，带引导说明与时序图](docs/images/readme-page-light-zh.png)

## 组件画廊

<!-- gallery-table:start -->

点击缩略图或组件名，查看高清渲染图、用法说明和完整 Markdown。

### 数据与决策

| 预览 | 组件 | 用来做什么 |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#stats"><img src="docs/images/gallery/stats.png" width="168" alt="指标卡"></a> | [**指标卡**](docs/fork/samples/gallery/components.zh-CN.md#stats) · `stats` | 把关键数字和变化并排放在一条里。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#chart"><img src="docs/images/gallery/chart.png" width="168" alt="条形图、折线图和饼图"></a> | [**条形图、折线图和饼图**](docs/fork/samples/gallery/components.zh-CN.md#chart) · `chart` | 按项目对比、看时间趋势或展示占比。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#limits"><img src="docs/images/gallery/limits.png" width="168" alt="限值条"></a> | [**限值条**](docs/fork/samples/gallery/components.zh-CN.md#limits) · `limits` | 把实测值和上限放在同一把尺上。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#kv"><img src="docs/images/gallery/kv.png" width="168" alt="键值信息格"></a> | [**键值信息格**](docs/fork/samples/gallery/components.zh-CN.md#kv) · `kv` | 把元数据和简短事实排成紧凑的信息格。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#table"><img src="docs/images/gallery/table.png" width="168" alt="表格"></a> | [**表格**](docs/fork/samples/gallery/components.zh-CN.md#table) · `table` | 按列对照结构化信息。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#tableoptions"><img src="docs/images/gallery/tableOptions.png" width="168" alt="可排序、可筛选的表格"></a> | [**可排序、可筛选的表格**](docs/fork/samples/gallery/components.zh-CN.md#tableoptions) · `tableOptions` | 读者可以按列排序，也可以筛行，无需修改草稿。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#compare"><img src="docs/images/gallery/compare.png" width="168" alt="对比卡"></a> | [**对比卡**](docs/fork/samples/gallery/components.zh-CN.md#compare) · `compare` | 把推荐方案和其他选项的取舍摆在一起。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#ask"><img src="docs/images/gallery/ask.png" width="168" alt="读者选择"></a> | [**读者选择**](docs/fork/samples/gallery/components.zh-CN.md#ask) · `ask` | 让读者选一个方案，用 Reply 收回答案。 |

### 系统与流程

| 预览 | 组件 | 用来做什么 |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#sequence"><img src="docs/images/gallery/sequence.png" width="168" alt="时序图"></a> | [**时序图**](docs/fork/samples/gallery/components.zh-CN.md#sequence) · `sequence` | 按顺序跟踪参与者之间的消息。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#flow"><img src="docs/images/gallery/flow.png" width="168" alt="流程图与架构图"></a> | [**流程图与架构图**](docs/fork/samples/gallery/components.zh-CN.md#flow) · `flow` | 表示依赖、分支和方向，不用手摆坐标。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#state"><img src="docs/images/gallery/state.png" width="168" alt="状态图"></a> | [**状态图**](docs/fork/samples/gallery/components.zh-CN.md#state) · `state` | 标出哪些事件会让系统在状态之间切换。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#tree"><img src="docs/images/gallery/tree.png" width="168" alt="树与层级图"></a> | [**树与层级图**](docs/fork/samples/gallery/components.zh-CN.md#tree) · `tree` | 展示目录、分类树或组织层级。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#timeline"><img src="docs/images/gallery/timeline.png" width="168" alt="时间线"></a> | [**时间线**](docs/fork/samples/gallery/components.zh-CN.md#timeline) · `timeline` | 按先后排出阶段和里程碑。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#er"><img src="docs/images/gallery/er.png" width="168" alt="实体关系图"></a> | [**实体关系图**](docs/fork/samples/gallery/components.zh-CN.md#er) · `er` | 同时展示实体、字段和关系基数。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#class"><img src="docs/images/gallery/class.png" width="168" alt="UML 类图"></a> | [**UML 类图**](docs/fork/samples/gallery/components.zh-CN.md#class) · `class` | 呈现接口、方法和类之间的关系。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#api"><img src="docs/images/gallery/api.png" width="168" alt="API 与 RPC 契约"></a> | [**API 与 RPC 契约**](docs/fork/samples/gallery/components.zh-CN.md#api) · `api` | 列出端点、参数、请求与响应结构。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#steps"><img src="docs/images/gallery/steps.png" width="168" alt="分步讲解"></a> | [**分步讲解**](docs/fork/samples/gallery/components.zh-CN.md#steps) · `steps` | 按图里的节点逐步讲，有需要时关联代码行。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#changes"><img src="docs/images/gallery/changes.png" width="168" alt="图中的变更标记"></a> | [**图中的变更标记**](docs/fork/samples/gallery/components.zh-CN.md#changes) · `changes` | 在支持的图里标记新增、删除和改动。 |

### 代码与证据

| 预览 | 组件 | 用来做什么 |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#code"><img src="docs/images/gallery/code.png" width="168" alt="代码与命令"></a> | [**代码与命令**](docs/fork/samples/gallery/components.zh-CN.md#code) · `code` | 用语言高亮显示可运行的代码和终端命令。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#quote"><img src="docs/images/gallery/quote.png" width="168" alt="源文件摘录"></a> | [**源文件摘录**](docs/fork/samples/gallery/components.zh-CN.md#quote) · `quote` | 直接摘出真实文件的行，不让模型重抄。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#diff"><img src="docs/images/gallery/diff.png" width="168" alt="代码差异"></a> | [**代码差异**](docs/fork/samples/gallery/components.zh-CN.md#diff) · `diff` | 连同上下文查看新增与删除。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#review"><img src="docs/images/gallery/review.png" width="168" alt="逐行代码审查"></a> | [**逐行代码审查**](docs/fork/samples/gallery/components.zh-CN.md#review) · `review` | 把发现贴到对应的行或变更块旁边。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#annot"><img src="docs/images/gallery/annot.png" width="168" alt="逐词旁注"></a> | [**逐词旁注**](docs/fork/samples/gallery/components.zh-CN.md#annot) · `annot` | 直接解释一个词句的意思，或指出为什么要改。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#image"><img src="docs/images/gallery/image.png" width="168" alt="图片"></a> | [**图片**](docs/fork/samples/gallery/components.zh-CN.md#image) · `image` | 把已有截图或插图放进页面，并加上说明。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#math"><img src="docs/images/gallery/math.png" width="168" alt="公式"></a> | [**公式**](docs/fork/samples/gallery/components.zh-CN.md#math) · `math` | 在正文里写行内公式或独立公式。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#html-svg"><img src="docs/images/gallery/html-svg.png" width="168" alt="自定义 HTML 或 SVG"></a> | [**自定义 HTML 或 SVG**](docs/fork/samples/gallery/components.zh-CN.md#html-svg) · `html/svg` | 内置组件不合适时可嵌入自定义标记；内嵌 HTML 脚本不会运行。 |

### 阅读与跟进

| 预览 | 组件 | 用来做什么 |
| :--- | :--- | :--- |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#callout"><img src="docs/images/gallery/callout.png" width="168" alt="结论与提示框"></a> | [**结论与提示框**](docs/fork/samples/gallery/components.zh-CN.md#callout) · `callout` | 把结论、说明或警告从正文里提出来。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#tabs"><img src="docs/images/gallery/tabs.png" width="168" alt="标签页"></a> | [**标签页**](docs/fork/samples/gallery/components.zh-CN.md#tabs) · `tabs` | 在相关小节或不同代码视图之间切换。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#fold"><img src="docs/images/gallery/fold.png" width="168" alt="折叠小节"></a> | [**折叠小节**](docs/fork/samples/gallery/components.zh-CN.md#fold) · `fold` | 收起背景和细节，保留需要时展开的入口。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#task"><img src="docs/images/gallery/task.png" width="168" alt="任务清单"></a> | [**任务清单**](docs/fork/samples/gallery/components.zh-CN.md#task) · `task` | 把待办、负责人和日期写在一起。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#tag"><img src="docs/images/gallery/tag.png" width="168" alt="行内标签"></a> | [**行内标签**](docs/fork/samples/gallery/components.zh-CN.md#tag) · `tag` | 直接在相关文字旁标明状态。 |
| <a href="docs/fork/samples/gallery/components.zh-CN.md#risk"><img src="docs/images/gallery/risk.png" width="168" alt="风险标记"></a> | [**风险标记**](docs/fork/samples/gallery/components.zh-CN.md#risk) · `risk` | 在表格单元格里直接标出风险等级。 |

<!-- gallery-table:end -->

## 只改一处，其余保留

页面自带 Markdown 草稿。读者可以用 Reply 按钮收集批注和选项，再发回 Agent。小改动时，[只读、只替换一个面板](docs/fork/panel-inspect.md)，不用重新生成整份草稿。

> 只改 B 面板，更新发布条件，其他面板原样保留。

忘了写法可以用[组件速查](docs/fork/brief-component-help.md)，想看完整示例再翻语法手册。

## 主题与动效

在页面工具栏切换浅色和深色。默认是 Claude 风格，也能选 Blueprint、shadcn、Paper，或写一份自己的[主题文件](docs/reference.md#your-own-theme)。

想做一段按节奏推进的讲解，就给[视频草稿](docs/video.md)加上旁白。播放器逐段揭示画面，并高亮正在讲的部分。

![带字幕和人物高亮的讲解视频画面](docs/images/readme-video-sequence-zh.png)

[查看视频标题卡](docs/images/readme-video-title-zh.png)

## 设置

想换默认主题，或者只让这一页用深色，直接告诉 Agent。想从终端运行，请看[自带的 CLI 入口](INSTALL.md#run-the-bundled-cli)：安装 skill 不会同时安装全局命令。更新方式也写在[安装指南](INSTALL.md)里。

## 开发

```bash
npm ci
npm run build
npm test
npm run snapshot
```

测试流程与示例再生成方式见[贡献与开发说明](CONTRIBUTING.md)。

## 许可证

MIT。Reply as Artifact 派生自 [QingYunA/answer-me-with-html](https://github.com/QingYunA/answer-me-with-html)。
