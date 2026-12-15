# Reply as Artifact

[English](README.md)

<div align="center">
<strong>短草稿，变成可打开、可操作、可回复的离线页面。</strong>
<br>
<img src="https://img.shields.io/badge/Node.js-20%2B-316e42" alt="Node.js 20+">
<img src="https://img.shields.io/badge/HTML-offline-5465be" alt="Offline HTML">
</div>

![演示：提问、生成页面、点选并生成可回传的选择与批注](docs/images/readme-workflow-zh.gif)

[安装](#安装) · [视频案例](#视频案例) · [组件画廊](#组件画廊)

## 安装

渲染器最低支持 **Node.js 20**。用下面的命令安装时，最新版安装器最低要求 **Node.js 22.20.0**。

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

**不用 `npx`：** 从仓库下载 ZIP，把完整的 skill 文件夹复制到 Agent 的 skills 目录，直接使用内置渲染器。[手动安装步骤](INSTALL.md#install-without-npx)

装好后试着对 Agent 说：**“把这份上线计划做成一页 HTML，标出先发什么、哪些风险会卡住发布。”** 各宿主的配置方法见[安装指南](INSTALL.md)。

## 模型少写多少

![六项配对任务的成本估算：充分命中缓存时，Reply as Artifact 约为每次 0.0093 美元；直接写 HTML 约为 0.0280 美元](docs/images/readme-api-cost-zh.svg)

重跑五条固定读取路径，平均每页读取 **1,304.6 个指令 token**；图中六个早期任务的成本是估算值，不是实测账单。[完整样本、token 与按需读取测试](bench/README.md)。

## 示例

**准备做新产品？** 试着说：“先采访我，问清结账流程，写出验收条件，再给我两个能点的方案。” 在原型上批注并选好方案，把**回复**粘贴给 Agent，再请它[把确认的流程拆成任务](skills/reply-as-artifact/references/routes/spec.md)。

| 纯文字 | 可批注、可交互的页面 |
| --- | --- |
| ![纯文字结论](docs/images/plain-answer-zh.png) | ![页面点选和回复](docs/images/readme-reply-zh.gif) |

**结账新版能扩大灰度了吗？** 完成率提高了，但退款延迟没达标。这份交互报告把关键指标、设备对照图、发布门槛、备选方案和负责人放在同一页。打开成品可以继续看证据，也能收集评审批注。

[下载可离线打开的报告](docs/demo/checkout/) · [查看生成它的 Markdown](examples/workflows/checkout-launch.md)

[![结账新版发布评审的真实渲染图：试点结论、关键指标与对照图](docs/images/readme-checkout-zh.png)](docs/demo/checkout/)

想看另一种用法？[跨文件代码审查](examples/workflows/queue-retry-review.md)把每条发现放到对应代码旁。[报告和审查版式](docs/fork/artifact-layouts.md)可以从同一份草稿切换。

**更多成品**

| 跨文件审查 | 指标图表 | 方案比较 |
| --- | --- | --- |
| [![跨文件审查](docs/images/readme-review.png)](examples/workflows/queue-retry-review.md) | [![指标图表](docs/images/readme-chart.png)](docs/fork/samples/gallery/components.md#chart) | [![方案比较](docs/images/readme-compare.png)](docs/fork/samples/gallery/components.md#compare) |

**同一个页面，四种主题**

![Claude、Blueprint、卡片（shadcn）和 Paper 主题](docs/images/theme-sheet-zh.png)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-page-dark-zh.png">
  <img src="docs/images/readme-page-light-zh.png" alt="随浏览器配色切换的技术讲解页面">
</picture>

## 视频案例

**结账新版该扩大灰度了吗？** 跟着一笔订单走完结账和退款流程，再看转化率提升了多少、退款入账超时了多久。六幕动画把 Markdown 草稿里的流程图、时序图、图表和时间线串成一次发布评审。

[![动图片段：结账流程与镜头移动](docs/images/readme-video-preview-zh.gif)](docs/readme-media/artifact-tour-zh.mp4)

**[打开或下载带配音的 MP4](docs/readme-media/artifact-tour-zh.mp4)**

[查看 Markdown 草稿](examples/video-artifact-tour.md) · [视频写法和音色设置](docs/video.zh-CN.md#选择在线配音)

## 只改一处，其余保留

页面自带 Markdown 草稿。读者可以用 Reply 按钮收集批注和选项，再发回 Agent。小改动时，[只读、只替换一个面板](docs/fork/panel-inspect.md)，不用重新生成整份草稿。

> 只改 B 面板，更新发布条件，其他面板原样保留。

忘了写法可以用[组件速查](docs/fork/brief-component-help.md)，想看完整示例再翻语法手册。

## 组件画廊

<!-- gallery-table:start -->

点击缩略图或组件名，查看高清渲染图、用法说明和完整 Markdown。

<details>
<summary>数据与决策</summary>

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
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#ask">读者选择</a></strong> · <code>ask</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#ask"><img src="docs/images/gallery/ask-zh.png" width="400" alt="读者选择"></a><br>让读者选一个方案，用 Reply 收回答案。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#mockup">可点原型</a></strong> · <code>mockup</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#mockup"><img src="docs/images/gallery/mockup-zh.png" width="400" alt="可点原型"></a><br>走一遍流程，并批注屏幕上的具体元素。</td>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#interview">采访表单</a></strong> · <code>interview</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#interview"><img src="docs/images/gallery/interview-zh.png" width="400" alt="采访表单"></a><br>收集排序、评分与有条件的追问答案。</td>
</tr>
<tr>
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#what-if">假设推演</a></strong> · <code>what-if</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#what-if"><img src="docs/images/gallery/what-if-zh.png" width="400" alt="假设推演"></a><br>拖动输入滑块，立即查看公式结果。</td>
<td width="50%"></td>
</tr>
</table>
</details>

<details>
<summary>系统与流程</summary>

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
</details>

<details>
<summary>代码与证据</summary>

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
</details>

<details>
<summary>阅读与跟进</summary>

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
</details>

<!-- gallery-table:end -->

## 设置

在页面工具栏切换浅色和深色。默认是 Claude 风格，也能选 Blueprint、shadcn、Paper，或写一份自己的[主题文件](docs/reference.md#your-own-theme)。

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
