# Reply as Artifact

[English](README.md)

**让 AI 的回答变成一页能打开、能批注、能分享的 HTML。**

报告里的关键数字、方案之间的取舍、代码行旁的问题，都可以放在同一页。Agent 写简短的 Markdown，Reply as Artifact 负责画图、排版和交互。

[安装 skill](#安装) · [看实际生成的短片](#视频案例) · [浏览组件](#组件画廊) · [比较 Token 和费用](#模型少写多少)

![工作流程：写 Markdown 草稿、渲染图表、分享可离线打开的 HTML](docs/images/readme-hero-zh.svg)

打开成品只需要浏览器。下载后离线也能看。

## 安装

渲染器最低支持 **Node.js 20**。用下面的命令安装时，最新版安装器最低要求 **Node.js 22.20.0**。

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

**不用 `npx`：** 从仓库下载 ZIP，把完整的 skill 文件夹复制到 Agent 的 skills 目录，直接使用内置渲染器。[手动安装步骤](INSTALL.md#install-without-npx)

装好后试着对 Agent 说：**“把这份上线计划做成一页 HTML，标出先发什么、哪些风险会卡住发布。”** 各宿主的配置方法见[安装指南](INSTALL.md)。

## 模型少写多少

**五道题实测，1.1 版平均每页少读 65.49% 的说明。** 做一张 Markdown 表格，Agent 读完核心说明就能动笔。要画图，再单独查图表写法。

算上实际读过的指南和命令帮助，平均读取量从 3,800.8 降到 1,311.6 Token。草稿平均从 394.8 增至 439.2 Token（+11.25%）。两个版本的五份草稿都一次渲染成功。[查看草稿和验收结果](bench/README.md#on-demand-skill-reads-2026-12)。

### 直接写 HTML 与两款 skill 的对比

**六道题，三种写法，每次都用独立会话。** 下方两张图沿用 1.1 版精简前的数据，覆盖普通看板、长文档、架构浏览、字幕视频、报告和代码审查。

![三组对照，平均读取和输出 Token。直接写 HTML 104.8 / 1,376.7，answer-me-with-html 8,692.7 / 383.7，本项目 4,521.7 / 399.5](docs/images/readme-token-comparison-zh.svg)

在这组实验中，相比 answer-me-with-html，本项目**少读 48.0%**，草稿**多写 4.1%**。相比直接写 HTML，本项目**少写 71.0%**，但首次还要读 skill。

读取包括题目、实际读到的说明和命令帮助；写出只算模型写的 HTML 或 Markdown。按 `o200k_base` 统计，不是 Claude 账单，也不把工具渲染出来的 HTML 算成模型输出。[逐题读写数据、18 份样本和验证记录](bench/results/artifact-2026-12/README.md)。

### 换成美元是多少

按 [Claude Opus 5.5 的标准 API 费率](https://www.anthropic.com/claude-opus-5-5)，每百万 Token：**普通输入 $4，输出 $20，写入 5 分钟缓存 $5，命中后读取 $0.20**。每个输出 Token 的单价是普通输入的 **5 倍**。图中用六道题的平均用量估算每次任务的美元成本。

![Opus 5.5 每次任务估算：直接写 HTML 三种情况均为 $0.0280；answer-me-with-html 为 $0.0424、$0.0510、$0.0098；本项目为 $0.0261、$0.0305、$0.0093](docs/images/readme-api-cost-zh.svg)

即使不走缓存，本项目虽然多读，估算费用仍比直接写 HTML **低约 7%**；可复用输入全命中时，**低约 67%**。续用不是免费：只有未变、未过期且符合条件的[提示前缀](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)按折扣价计费，新输入和新输出照常付费。续用情形假设实测的说明书和帮助内容全部命中，题目与输出规模不变。这是按实测文本量套用费率，不是 Opus 实跑账单，也没有测实际命中率。[计算方式与假设](bench/results/artifact-2026-12/README.md#illustrative-claude-opus-55-api-cost)。

### 另外两项工作流实测

在新版 CLI 上，组件速查五组请求共读 **4,065 → 611** Token（−85.0%）；改单个面板的三个示例共读 **1,730 → 378**（−78.2%）。这两项只算对应操作的读取量，不算答案输出。[查看按需读取实测](bench/README.md#artifact-workflow-scoped-reads-2026-12)。

## 示例

**结账新版能扩大灰度了吗？** 完成率提高了，但退款延迟没达标。这份交互报告把关键指标、设备对照图、发布门槛、备选方案和负责人放在同一页。打开成品可以继续看证据，也能收集评审批注。

[下载可离线打开的报告](docs/demo/checkout/) · [查看生成它的 Markdown](examples/workflows/checkout-launch.md)

[![结账新版发布评审的真实渲染图：试点结论、关键指标与对照图](docs/images/readme-checkout-zh.png)](docs/demo/checkout/)

想看另一种用法？[跨文件代码审查](examples/workflows/queue-retry-review.md)把每条发现放到对应代码旁。[报告和审查版式](docs/fork/artifact-layouts.md)可以从同一份草稿切换。

## 视频案例

**视频演示：一次结账灰度如何做决定。** 六幕依次展示流程图、时序图、柱形图、限值条、状态图和时间线。看节点如何跨幕移动、图表如何随字幕出现，以及超限值如何获得聚焦。普通话旁白使用晓晓。[视频写法和音色设置](docs/video.zh-CN.md#选择在线配音)。

[![实际生成的讲解视频：流程转场、图表逐步揭示、状态聚焦](docs/readme-media/artifact-tour-zh.gif)](docs/readme-media/artifact-tour-zh.mp4)

[播放或下载 MP4](docs/readme-media/artifact-tour-zh.mp4) · [查看生成视频的 Markdown](examples/video-artifact-tour.md)

## 只改一处，其余保留

页面自带 Markdown 草稿。读者可以用 Reply 按钮收集批注和选项，再发回 Agent。小改动时，[只读、只替换一个面板](docs/fork/panel-inspect.md)，不用重新生成整份草稿。

> 只改 B 面板，更新发布条件，其他面板原样保留。

忘了写法可以用[组件速查](docs/fork/brief-component-help.md)，想看完整示例再翻语法手册。

## 组件画廊

<!-- gallery-table:start -->

点击缩略图或组件名，查看高清渲染图、用法说明和完整 Markdown。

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
<td width="50%" valign="top"><strong><a href="docs/fork/samples/gallery/components.zh-CN.md#ask">读者选择</a></strong> · <code>ask</code><br><a href="docs/fork/samples/gallery/components.zh-CN.md#ask"><img src="docs/images/gallery/ask-zh.png" width="400" alt="读者选择"></a><br>让读者选一个方案，用 Reply 收回答案。</td>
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
