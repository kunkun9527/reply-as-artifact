# Reply as Artifact

[English](README.md)

<div align="center">

**让 Agent 用一页能点、能批注、能回复的网页回答你，而不是一大段文字。**

<a href="https://www.npmjs.com/package/reply-as-artifact"><img src="https://img.shields.io/npm/v/reply-as-artifact?color=c2410c" alt="npm 版本"></a>
<a href="https://github.com/kunkun9527/reply-as-artifact/actions/workflows/ci.yml"><img src="https://github.com/kunkun9527/reply-as-artifact/actions/workflows/ci.yml/badge.svg" alt="CI 状态"></a>
<img src="https://img.shields.io/badge/Node.js-20%2B-316e42" alt="Node.js 20+">
<img src="https://img.shields.io/badge/HTML-offline-5465be" alt="离线 HTML">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6b7280" alt="MIT 许可证"></a>

[成品展示](#成品展示) · [视频案例](#视频案例) · [安装](#安装) · [组件画廊](#组件画廊) · [主题](#主题) · [Token 与费用](#模型少写多少)

</div>

![演示：提问、生成页面、点选并生成可回传的选择与批注](docs/images/readme-workflow-zh.gif)

<p align="center"><a href="#模型少写多少"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-highlights-dark-zh.png"><img src="docs/images/readme-highlights-light-zh.png" width="820" alt="单个离线 HTML 文件 · 35 种组件 · 比直接写 HTML 少写 71% Token · 带配音的讲解视频"></picture></a></p>

Agent 只写一份简短的 Markdown 草稿，画图、排版和交互都由 Reply as Artifact 完成。读者在页面上选择、批注，再点**回复**，把结果一次性发回 Agent。

## 成品展示

同一个结账功能，从对齐需求、审查代码到决定是否放量，每一步都能让 Agent 做成一页。

### 对齐需求：先采访，再给能点的原型

试着说：**“先采访我，问清结账流程，再给我两个能点的方案。”** 页面里有带追问的采访表单、两个可点击的原型和一组可拖动的试算。在原型上批注、选好方案后点**回复**，再请 Agent [把确认的流程拆成任务](skills/reply-as-artifact/references/routes/spec.md)。

[![新版结账需求页的真实渲染图：采访表单、两个可点原型和收益试算](docs/images/readme-spec-zh.png)](docs/demo/checkout/)

[下载可离线打开的需求页](docs/demo/checkout/) · [查看生成它的 Markdown](examples/workflows/spec-checkout.md)

### 审查代码：发现贴在对应代码行旁

跨文件审查从消息队列一路跟到账本写入，每条发现都挂在它所指的行上，验收测试放在标签页里。[报告和审查版式](docs/fork/artifact-layouts.md)可以从同一份草稿切换。

[![跨文件代码审查：发现挂在对应代码行旁](docs/images/readme-review.png)](examples/workflows/queue-retry-review.md)

[查看生成它的 Markdown](examples/workflows/queue-retry-review.md)

### 发布评审：数字、门槛和方案放一页

**结账新版能扩大灰度了吗？** 完成率提高了，但退款延迟没达标。关键指标、设备对照图、发布门槛、备选方案和负责人都在同一页，评审人可以直接留批注。

[![结账新版发布评审的真实渲染图：试点结论、关键指标与对照图](docs/images/readme-checkout-zh.png)](docs/demo/checkout/)

[下载可离线打开的报告](docs/demo/checkout/) · [查看生成它的 Markdown](examples/workflows/checkout-launch.md)

## 视频案例

**结账新版该扩大灰度了吗？** 跟着一笔订单走完结账和退款流程，再看转化率提升了多少、退款入账超时了多久。六幕动画把 Markdown 草稿里的流程图、时序图、图表和时间线串成一次发布评审，配音由在线语音自动生成。

[![动图片段：结账流程与镜头移动](docs/images/readme-video-preview-zh.gif)](docs/readme-media/artifact-tour-zh.mp4)

**[打开或下载带配音的 MP4](docs/readme-media/artifact-tour-zh.mp4)** · 约 70 秒

[查看 Markdown 草稿](examples/video-artifact-tour.md) · [视频写法和音色设置](docs/video.zh-CN.md#选择在线配音)

## 安装

渲染器最低支持 **Node.js 20**。用下面的命令安装时，最新版安装器最低要求 **Node.js 22.20.0**。

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

**不用 `npx`：** 从仓库下载 ZIP，把完整的 skill 文件夹复制到 Agent 的 skills 目录，直接使用内置渲染器。[手动安装步骤](INSTALL.md#install-without-npx)

装好后试着对 Agent 说：**“把这份上线计划做成一页 HTML，标出先发什么、哪些风险会卡住发布。”** 各宿主的配置方法见[安装指南](INSTALL.md)。

## 只改一处，其余保留

纯文字回答只能整段重写；做成页面后，读者可以点选、批注，用**回复**按钮把意见一次发回 Agent。

| 纯文字 | 可批注、可交互的页面 |
| --- | --- |
| ![纯文字结论](docs/images/plain-answer-zh.png) | ![页面点选和回复](docs/images/readme-reply-zh.gif) |

页面自带 Markdown 草稿。小改动时，[只读、只替换一个面板](docs/fork/panel-inspect.md)，不用重新生成整份草稿：

> 只改 B 面板，更新发布条件，其他面板原样保留。

忘了写法可以用[组件速查](docs/fork/brief-component-help.md)，想看完整示例再翻语法手册。实测改单个面板的三个示例共读 **1,730 → 378** Token（−78.2%），五组组件速查共读 **4,065 → 611**（−85.0%）。[按需读取实测](bench/README.md#artifact-workflow-scoped-reads-2026-12)

## 组件画廊

<!-- gallery-table:start -->

共 35 个组件。点击缩略图或组件名，查看高清渲染图、用法说明和完整 Markdown。

[交互与反馈](#交互与反馈) 4 · [数据与决策](#数据与决策) 7 · [系统与流程](#系统与流程) 10 · [代码与证据](#代码与证据) 8 · [阅读与跟进](#阅读与跟进) 6

### 交互与反馈

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#ask">读者选择</a></strong> · <code>ask</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#ask"><img src="docs/images/gallery/ask-zh.png" width="400" alt="读者选择"></a><br>让读者选一个方案，用 Reply 收回答案。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#mockup">可点原型</a></strong> · <code>mockup</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#mockup"><img src="docs/images/gallery/mockup-zh.png" width="400" alt="可点原型"></a><br>走一遍流程，并批注屏幕上的具体元素。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#interview">采访表单</a></strong> · <code>interview</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#interview"><img src="docs/images/gallery/interview-zh.png" width="400" alt="采访表单"></a><br>收集排序、评分与有条件的追问答案。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#what-if">假设推演</a></strong> · <code>what-if</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#what-if"><img src="docs/images/gallery/what-if-zh.png" width="400" alt="假设推演"></a><br>拖动输入滑块，立即查看公式结果。</td>
</tr>
</table>

### 数据与决策

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#stats">指标卡</a></strong> · <code>stats</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#stats"><img src="docs/images/gallery/stats-zh.png" width="400" alt="指标卡"></a><br>把关键数字和变化并排放在一条里。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#chart">条形图、折线图和饼图</a></strong> · <code>chart</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#chart"><img src="docs/images/gallery/chart-zh.png" width="400" alt="条形图、折线图和饼图"></a><br>按项目对比、看时间趋势或展示占比。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#limits">限值条</a></strong> · <code>limits</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#limits"><img src="docs/images/gallery/limits-zh.png" width="400" alt="限值条"></a><br>把实测值和上限放在同一把尺上。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#kv">键值信息格</a></strong> · <code>kv</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#kv"><img src="docs/images/gallery/kv-zh.png" width="400" alt="键值信息格"></a><br>把元数据和简短事实排成紧凑的信息格。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#table">表格</a></strong> · <code>table</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#table"><img src="docs/images/gallery/table-zh.png" width="400" alt="表格"></a><br>按列对照结构化信息。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#tableoptions">可排序、可筛选的表格</a></strong> · <code>tableOptions</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#tableoptions"><img src="docs/images/gallery/tableOptions-zh.png" width="400" alt="可排序、可筛选的表格"></a><br>读者可以按列排序，也可以筛行，无需修改草稿。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#compare">对比卡</a></strong> · <code>compare</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#compare"><img src="docs/images/gallery/compare-zh.png" width="400" alt="对比卡"></a><br>把推荐方案和其他选项的取舍摆在一起。</td>
<td width="50%"></td>
</tr>
</table>

### 系统与流程

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#sequence">时序图</a></strong> · <code>sequence</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#sequence"><img src="docs/images/gallery/sequence-zh.png" width="400" alt="时序图"></a><br>按顺序跟踪参与者之间的消息。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#flow">流程图与架构图</a></strong> · <code>flow</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#flow"><img src="docs/images/gallery/flow-zh.png" width="400" alt="流程图与架构图"></a><br>表示依赖、分支和方向，不用手摆坐标。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#state">状态图</a></strong> · <code>state</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#state"><img src="docs/images/gallery/state-zh.png" width="400" alt="状态图"></a><br>标出哪些事件会让系统在状态之间切换。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#tree">树与层级图</a></strong> · <code>tree</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#tree"><img src="docs/images/gallery/tree-zh.png" width="400" alt="树与层级图"></a><br>展示目录、分类树或组织层级。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#timeline">时间线</a></strong> · <code>timeline</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#timeline"><img src="docs/images/gallery/timeline-zh.png" width="400" alt="时间线"></a><br>按先后排出阶段和里程碑。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#er">实体关系图</a></strong> · <code>er</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#er"><img src="docs/images/gallery/er-zh.png" width="400" alt="实体关系图"></a><br>同时展示实体、字段和关系基数。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#class">UML 类图</a></strong> · <code>class</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#class"><img src="docs/images/gallery/class-zh.png" width="400" alt="UML 类图"></a><br>呈现接口、方法和类之间的关系。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#api">API 与 RPC 契约</a></strong> · <code>api</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#api"><img src="docs/images/gallery/api-zh.png" width="400" alt="API 与 RPC 契约"></a><br>列出端点、参数、请求与响应结构。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#steps">分步讲解</a></strong> · <code>steps</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#steps"><img src="docs/images/gallery/steps-zh.png" width="400" alt="分步讲解"></a><br>按图里的节点逐步讲，有需要时关联代码行。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#changes">图中的变更标记</a></strong> · <code>changes</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#changes"><img src="docs/images/gallery/changes-zh.png" width="400" alt="图中的变更标记"></a><br>在支持的图里标记新增、删除和改动。</td>
</tr>
</table>

### 代码与证据

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#code">代码与命令</a></strong> · <code>code</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#code"><img src="docs/images/gallery/code-zh.png" width="400" alt="代码与命令"></a><br>用语言高亮显示可运行的代码和终端命令。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#quote">源文件摘录</a></strong> · <code>quote</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#quote"><img src="docs/images/gallery/quote-zh.png" width="400" alt="源文件摘录"></a><br>直接摘出真实文件的行，不让模型重抄。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#diff">代码差异</a></strong> · <code>diff</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#diff"><img src="docs/images/gallery/diff-zh.png" width="400" alt="代码差异"></a><br>连同上下文查看新增与删除。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#review">逐行代码审查</a></strong> · <code>review</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#review"><img src="docs/images/gallery/review-zh.png" width="400" alt="逐行代码审查"></a><br>把发现贴到对应的行或变更块旁边。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#annot">逐词旁注</a></strong> · <code>annot</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#annot"><img src="docs/images/gallery/annot-zh.png" width="400" alt="逐词旁注"></a><br>直接解释一个词句的意思，或指出为什么要改。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#image">图片</a></strong> · <code>image</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#image"><img src="docs/images/gallery/image-zh.png" width="400" alt="图片"></a><br>把已有截图或插图放进页面，并加上说明。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#math">公式</a></strong> · <code>math</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#math"><img src="docs/images/gallery/math-zh.png" width="400" alt="公式"></a><br>在正文里写行内公式或独立公式。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#html-svg">自定义 HTML 或 SVG</a></strong> · <code>html/svg</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#html-svg"><img src="docs/images/gallery/html-svg-zh.png" width="400" alt="自定义 HTML 或 SVG"></a><br>内置组件不合适时可嵌入自定义标记；内嵌 HTML 脚本不会运行。</td>
</tr>
</table>

### 阅读与跟进

<table>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#callout">结论与提示框</a></strong> · <code>callout</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#callout"><img src="docs/images/gallery/callout-zh.png" width="400" alt="结论与提示框"></a><br>把结论、说明或警告从正文里提出来。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#tabs">标签页</a></strong> · <code>tabs</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#tabs"><img src="docs/images/gallery/tabs-zh.png" width="400" alt="标签页"></a><br>在相关小节或不同代码视图之间切换。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#fold">折叠小节</a></strong> · <code>fold</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#fold"><img src="docs/images/gallery/fold-zh.png" width="400" alt="折叠小节"></a><br>收起背景和细节，保留需要时展开的入口。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#task">任务清单</a></strong> · <code>task</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#task"><img src="docs/images/gallery/task-zh.png" width="400" alt="任务清单"></a><br>把待办、负责人和日期写在一起。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#tag">行内标签</a></strong> · <code>tag</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#tag"><img src="docs/images/gallery/tag-zh.png" width="400" alt="行内标签"></a><br>直接在相关文字旁标明状态。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#risk">风险标记</a></strong> · <code>risk</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#risk"><img src="docs/images/gallery/risk-zh.png" width="400" alt="风险标记"></a><br>在表格单元格里直接标出风险等级。</td>
</tr>
</table>

<!-- gallery-table:end -->

## 主题

每个页面都自带四种主题，每种都有浅色和深色。读者在页面工具栏里切换，草稿不用改。下面是同一页面在每种主题、每种明暗下的样子。

<table>
<tr><th width="16%"></th><th width="42%">浅色</th><th width="42%">深色</th></tr>
<tr>
<td valign="top"><strong>Claude</strong><br><code>claude</code><br>默认外观。</td>
<td valign="top"><a href="docs/images/themes/claude-light-zh.png"><img src="docs/images/themes/claude-light-zh.png" width="400" alt="Claude 主题，浅色"></a></td>
<td valign="top"><a href="docs/images/themes/claude-dark-zh.png"><img src="docs/images/themes/claude-dark-zh.png" width="400" alt="Claude 主题，深色"></a></td>
</tr>
<tr>
<td valign="top"><strong>图纸</strong><br><code>blueprint</code><br>方正线条，像工程图纸。</td>
<td valign="top"><a href="docs/images/themes/blueprint-light-zh.png"><img src="docs/images/themes/blueprint-light-zh.png" width="400" alt="图纸主题，浅色"></a></td>
<td valign="top"><a href="docs/images/themes/blueprint-dark-zh.png"><img src="docs/images/themes/blueprint-dark-zh.png" width="400" alt="图纸主题，深色"></a></td>
</tr>
<tr>
<td valign="top"><strong>卡片</strong><br><code>shadcn</code><br>shadcn/ui 风格的圆角卡片。</td>
<td valign="top"><a href="docs/images/themes/shadcn-light-zh.png"><img src="docs/images/themes/shadcn-light-zh.png" width="400" alt="卡片主题，浅色"></a></td>
<td valign="top"><a href="docs/images/themes/shadcn-dark-zh.png"><img src="docs/images/themes/shadcn-dark-zh.png" width="400" alt="卡片主题，深色"></a></td>
</tr>
<tr>
<td valign="top"><strong>纸张</strong><br><code>paper</code><br>衬线字体，适合长文阅读。</td>
<td valign="top"><a href="docs/images/themes/paper-light-zh.png"><img src="docs/images/themes/paper-light-zh.png" width="400" alt="纸张主题，浅色"></a></td>
<td valign="top"><a href="docs/images/themes/paper-dark-zh.png"><img src="docs/images/themes/paper-dark-zh.png" width="400" alt="纸张主题，深色"></a></td>
</tr>
</table>

想换默认主题，或者只让这一页用深色，直接告诉 Agent。也能写一份自己的[主题文件](docs/reference.md#your-own-theme)。

## 模型少写多少

**Agent 写 Markdown，不写 HTML。** 画图、样式和交互脚本都由渲染器生成，不占模型的输出 Token。

1.1 版五道题实测，平均读取的说明从 3,800.8 降到 1,311.6 Token（−65.49%），五份草稿都一次渲染成功；加入交互组件后按同样路径复测为 1,304.6；核心指引重排并加入阅读地图后为 1,371.6。[逐题草稿与验收](bench/README.md#on-demand-skill-reads-2026-12) · [交互组件复测](bench/README.md#interactive-spec-fixed-path-replay--固定路径复测) · [重排复测](bench/README.md#skill-reorganization-fixed-path-replay--技能重排复测)

![三组对照，平均读取和输出 Token。直接写 HTML 104.8 / 1,376.7，answer-me-with-html 8,692.7 / 383.7，本项目 4,521.7 / 399.5](docs/images/readme-token-comparison-zh.svg)

六道题、三种写法、每次独立会话（数据来自 1.1 版精简前）：相比直接写 HTML，本项目**少写 71.0%**，但首次要先读 skill；相比 answer-me-with-html，**少读 48.0%**。按 `o200k_base` 统计文本量，不是账单。[18 份样本与验证记录](bench/results/artifact-2026-12/README.md)

![Opus 5.5 每次任务估算：直接写 HTML 三种情况均为 $0.0280；answer-me-with-html 为 $0.0424、$0.0510、$0.0098；本项目为 $0.0261、$0.0305、$0.0093](docs/images/readme-api-cost-zh.svg)

按 [Claude Opus 5.5 标准 API 费率](https://www.anthropic.com/claude-opus-5-5)套用上述文本量估算：不走缓存时比直接写 HTML **低约 7%**，可复用的说明全部命中[提示缓存](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)时**低约 67%**。这是估算，不是实跑账单，也没有测实际命中率。[计算方式与假设](bench/results/artifact-2026-12/README.md#illustrative-claude-opus-55-api-cost)

## 设置

想从终端运行，请看[自带的 CLI 入口](INSTALL.md#run-the-bundled-cli)：安装 skill 不会同时安装全局命令。更新方式也写在[安装指南](INSTALL.md)里。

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
