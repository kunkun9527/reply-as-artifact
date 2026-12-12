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

选最适合内容的结构：趋势用图表，取舍用对比卡，发现就写在证据旁边。

### 对比方案

一张卡讲一个方案，推荐和取舍放在一起，方便直接比较。

![两个上线方案的对比卡](docs/images/readme-compare.png)

### 审查代码

把发现标在对应代码行上，即使那段代码引自另一个文件。

![代码旁边的逐行审查意见](docs/images/readme-review.png)

### 展示交接过程

写清谁给谁发了什么，渲染器把这些消息画成时序图。

![三方参与的发布时序图](docs/images/readme-diagram.png)

<details>
<summary>更多组件：指标、图表、标签页、折叠说明、任务、差异和表格</summary>

| 组件 | 适合展示 |
| --- | --- |
| [指标卡](docs/images/readme-stats.png) | 并排展示少量关键数字和变化。 |
| [图表](docs/images/readme-chart.png) | 把一小组数据画成带单位和标签的图。 |
| [标签页](docs/images/readme-tabs.png) | 在同一主题的不同视图间切换。 |
| [折叠说明](docs/images/readme-fold.png) | 正文先讲重点，细节随手展开。 |
| [任务和标签](docs/images/readme-tasks.png) | 把负责人、期限和状态放在最相关的位置。 |
| [代码差异](docs/images/readme-diff.png) | 连同必要的上下文展示改动行。 |
| [表格](docs/images/readme-table.png) | 并列摆出证据，在对应单元格标明风险。 |

</details>

查看[完整画廊草稿](docs/fork/samples/all-components.md)和[语法手册](docs/reference.md)。

## 只改一处，其余保留

页面自带 Markdown 草稿。读者可以用 Reply 按钮收集批注和选项，再发回 Agent。小改动时，[只读、只替换一个面板](docs/fork/panel-inspect.md)，不用重新生成整份草稿。

```bash
am inspect report.html
am inspect report.html --panel B
am patch report.html --panel B --from revision.md
am help brief stats chart
```

忘了写法可以用[组件速查](docs/fork/brief-component-help.md)，想看完整示例再翻语法手册。

## 主题与动效

在页面工具栏切换浅色和深色。默认是 Claude 风格，也能选 Blueprint、shadcn、Paper，或写一份自己的[主题文件](docs/reference.md#your-own-theme)。

想做一段按节奏推进的讲解，就给[视频草稿](docs/video.md)加上旁白。播放器逐段揭示画面，并高亮正在讲的部分。

![带字幕和人物高亮的讲解视频画面](docs/images/readme-video-sequence-zh.png)

[查看视频标题卡](docs/images/readme-video-title-zh.png)

## 设置

用 `am config` 改默认主题和模式。更新时沿用 skill 的注册名：

```bash
am config set theme claude
am config set mode light
npx -y skills update answer-me-with-html -y
```

### 高频模式

如果希望每个有实质内容的回答都附上一页，把下面的规则加到 Agent 的全局指令。

> 帮我打开 Reply as Artifact 的高频模式：在你的全局规则文件里加一条规则——"[answer-me-with-html always-on] 只要回复里给出了结论、总结、方案、对比、评审或讲解，就同时用 answer-me-with-html skill 生成一页 HTML（日常结论用 2～4 个面板），先渲染页面，再写文字回复，回复最后按 SKILL.md 对当前宿主的要求附上页面链接，不要先写文字再渲染。哪怕回答很短也要出，不要因为答案不长就跳过。渲染时加 --no-open，不要弹出浏览器。闲聊、没有结论的一两句话、纯命令输出、我要求纯文本时除外。另外，子 Agent 向父 Agent 汇报属于内部材料，不是给用户的回复：按父 Agent 的要求返回完整结论与证据，除了任务明确要求出页面，否则不要生成页面。"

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
