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

**同样五道题，三种做页面的方式。** 模型可以直接写完整 HTML，也可以使用原版 skill 或 Reply as Artifact，只写 Markdown 草稿，把排版、CSS 和 SVG 留给渲染器。

![同一道题组的平均输出 Token：直接写 HTML 1553.2，原版 skill 449.2，Reply as Artifact 436.2](docs/images/readme-token-comparison.svg)

| 做法 | 平均输出 Token | 相比直接写 HTML |
| --- | ---: | ---: |
| 模型直接写 HTML | 1,553.2 | 基准 |
| 原版 skill | 449.2 | −71.1% |
| **Reply as Artifact** | **436.2** | **−71.9%** |

这次对照里，Reply as Artifact 比原版 skill **少写 2.9%**；两种 skill 相比直接写 HTML 都少写约 71%。但参测的 Reply as Artifact 版本要**多读 174 个说明 Token**。如果只把说明和草稿加总，它反而比原版**多 2.0%**。

2026 年 12 月共跑了 15 个独立写稿会话。原版固定在 `735ae1a`，本项目固定在 `e5c5d79`。用 `o200k_base` 统计文本，不代表 Claude 账单，也不是最新版的端到端用量。[查看逐题数据与实测方法](bench/README.md#fork-vs-upstream-2026-12)。

### 另外两项工作流实测

在新版 CLI 上，组件速查五组请求共读 **4,065 → 611** Token（−85.0%）；改单个面板的三个示例共读 **1,730 → 378**（−78.2%）。这两项只算对应操作的读取量，不算答案输出。[查看按需读取实测](bench/README.md#artifact-workflow-scoped-reads-2026-12)。

## 示例

**[上线报告](examples/workflows/warehouse-rollout.md)。** 关键指标和主图先亮相，风险和行动放在相关决策旁。**[跨文件代码审查](examples/workflows/queue-retry-review.md)。** 摘出两个文件的关键代码，把发现贴到对应行。不必重写草稿就能换成[报告或审查版式](docs/fork/artifact-layouts.md)。

**TCP 讲解。** 用时序图跟着看握手过程，想看细节还能放大。[下载独立 HTML](docs/demo/)或[查看深色截图](docs/images/readme-page-dark-zh.png)。

![TCP 讲解成品，带引导说明与时序图](docs/images/readme-page-light-zh.png)

## 组件画廊

点开任意一项，就能看到它的用途、写法和可用截图。

### 数据与决策

<details>
<summary>指标卡 · <code>stats</code></summary>

把关键数字和变化并排放在一条里。

草稿写法: `*14 | Checks passed | +3`

![指标卡](docs/images/readme-stats.png)

</details>

<details>
<summary>条形图、折线图和饼图 · <code>chart</code></summary>

按项目对比、看时间趋势或展示占比。

草稿写法: `chart bar unit=ms`

![条形图、折线图和饼图](docs/images/readme-chart.png)

</details>

<details>
<summary>限值条 · <code>limits</code></summary>

把实测值和上限放在同一把尺上。

草稿写法: `Latency | 13 / 20 | ms`

</details>

<details>
<summary>键值信息格 · <code>kv</code></summary>

把元数据和简短事实排成紧凑的信息格。

草稿写法: `Owner: Devon`

</details>

<details>
<summary>表格 · <code>table</code></summary>

按列对照结构化信息。

草稿写法: `| Item | Result |`

![表格](docs/images/readme-table.png)

</details>

<details>
<summary>可排序、可筛选的表格 · <code>tableOptions</code></summary>

读者可以按列排序，也可以筛行，无需修改草稿。

草稿写法: `{table sort filter}`

</details>

<details>
<summary>对比卡 · <code>compare</code></summary>

把推荐方案和其他选项的取舍摆在一起。

草稿写法: `* Stage the rollout`

![对比卡](docs/images/readme-compare.png)

</details>

<details>
<summary>读者选择 · <code>ask</code></summary>

让读者选一个方案，用 Reply 收回答案。

草稿写法: `* Stage the rollout | Lower risk`

</details>

### 系统与流程

<details>
<summary>时序图 · <code>sequence</code></summary>

按顺序跟踪参与者之间的消息。

草稿写法: `Build -> Gate: Publish`

![时序图](docs/images/readme-diagram.png)

</details>

<details>
<summary>流程图与架构图 · <code>flow</code></summary>

表示依赖、分支和方向，不用手摆坐标。

草稿写法: `Client -> Server: Request`

</details>

<details>
<summary>状态图 · <code>state</code></summary>

标出哪些事件会让系统在状态之间切换。

草稿写法: `Idle -> Open: connect()`

</details>

<details>
<summary>树与层级图 · <code>tree</code></summary>

展示目录、分类树或组织层级。

草稿写法: `tree list`

</details>

<details>
<summary>时间线 · <code>timeline</code></summary>

按先后排出阶段和里程碑。

草稿写法: `Week 1 | Pilot | Check the results`

</details>

<details>
<summary>实体关系图 · <code>er</code></summary>

同时展示实体、字段和关系基数。

草稿写法: `User 1--* Order: places`

</details>

<details>
<summary>UML 类图 · <code>class</code></summary>

呈现接口、方法和类之间的关系。

草稿写法: `User ..> Store: uses`

</details>

<details>
<summary>API 与 RPC 契约 · <code>api</code></summary>

列出端点、参数、请求与响应结构。

草稿写法: `GET /users/{id}`

</details>

<details>
<summary>分步讲解 · <code>steps</code></summary>

按图里的节点逐步讲，有需要时关联代码行。

草稿写法: `Retry: Requeue the job`

</details>

<details>
<summary>图中的变更标记 · <code>changes</code></summary>

在支持的图里标记新增、删除和改动。

草稿写法: `+ Cache -> Worker`

</details>

### 代码与证据

<details>
<summary>代码与命令 · <code>code</code></summary>

用语言高亮显示可运行的代码和终端命令。

草稿写法: `js title="retry.js"`

</details>

<details>
<summary>源文件摘录 · <code>quote</code></summary>

直接摘出真实文件的行，不让模型重抄。

草稿写法: `js src=worker.js lines=12-20`

</details>

<details>
<summary>代码差异 · <code>diff</code></summary>

连同上下文查看新增与删除。

草稿写法: `diff js title="retry.js"`

![代码差异](docs/images/readme-diff.png)

</details>

<details>
<summary>逐行代码审查 · <code>review</code></summary>

把发现贴到对应的行或变更块旁边。

草稿写法: `13 blocking: Check retry safety`

![逐行代码审查](docs/images/readme-review.png)

</details>

<details>
<summary>逐词旁注 · <code>annot</code></summary>

直接解释一个词句的意思，或指出为什么要改。

草稿写法: `[retry]{A second attempt}`

</details>

<details>
<summary>图片 · <code>image</code></summary>

把已有截图或插图放进页面，并加上说明。

草稿写法: `![Dashboard](docs/images/readme-chart.png)`

</details>

<details>
<summary>公式 · <code>math</code></summary>

在正文里写行内公式或独立公式。

草稿写法: `$x^2$`

</details>

<details>
<summary>自定义 HTML 或 SVG · <code>html/svg</code></summary>

内置组件不合适时可嵌入自定义标记；内嵌 HTML 脚本不会运行。

草稿写法: `svg`

</details>

### 阅读与跟进

<details>
<summary>结论与提示框 · <code>callout</code></summary>

把结论、说明或警告从正文里提出来。

草稿写法: `callout warn Check before deploying`

</details>

<details>
<summary>标签页 · <code>tabs</code></summary>

在相关小节或不同代码视图之间切换。

草稿写法: `### Setup {tab}`

![标签页](docs/images/readme-tabs.png)

</details>

<details>
<summary>折叠小节 · <code>fold</code></summary>

收起背景和细节，保留需要时展开的入口。

草稿写法: `### Recovery {fold open}`

![折叠小节](docs/images/readme-fold.png)

</details>

<details>
<summary>任务清单 · <code>task</code></summary>

把待办、负责人和日期写在一起。

草稿写法: `- [ ] Add retry test | Devon | Mar 21`

![任务清单](docs/images/readme-tasks.png)

</details>

<details>
<summary>行内标签 · <code>tag</code></summary>

直接在相关文字旁标明状态。

草稿写法: `[[Ready|ok]]`

</details>

<details>
<summary>风险标记 · <code>risk</code></summary>

在表格单元格里直接标出风险等级。

草稿写法: `risk:med Staged deployment`

</details>

查看[完整画廊草稿](docs/fork/samples/all-components.md)与[语法手册](docs/reference.md)。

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
