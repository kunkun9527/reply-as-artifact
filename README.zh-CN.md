# Reply as Artifact

[English](README.md)

**给 AI 一个题目，拿到一页可以直接分享的 HTML。**

用简短的 Markdown 草稿写清内容，排版、图表和交互交给 skill。分享时，只要一个 HTML 文件。

![Markdown 草稿变成带流程图和图表的 HTML 页面](docs/images/readme-hero.svg)

[快速开始 ↓](#快速开始) · [看看渲染效果](#看看渲染效果)

## 快速开始

装好 skill 后，对 Agent 说：**用一页 HTML 讲解 TCP 三次握手。**

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

已经克隆仓库？在仓库根目录运行以下命令，再打开 `tcp.html`。只需 Node.js 20 或更新版本，无需全局安装 `am`。

```bash
node skills/answer-me-with-html/scripts/am.mjs render examples/tcp.en.md --no-open -o tcp.html
```

## 为什么用 Markdown？

把要讲的内容和要用的组件写清楚，其余交给命令行：排版、画 SVG、打包样式和交互。分享时只传一个 HTML 文件，不用再带一堆素材。

[仓库里的对照测试](bench/README.md)用的是九张手写 HTML 页面和九份 Markdown 草稿，平均分别为 4,893 和 612 个 token。模型少写了 87.5%。用 `node bench/corpus.mjs` 可以从已保存的数据复算这组数字。

## 看看渲染效果

这页 TCP 讲解由 Markdown 草稿直接生成。下载后的 HTML 可以离线打开，照样能切换主题、放大时序图。

![Claude 浅色主题下的 TCP 握手讲解](docs/images/readme-page-light-zh.png)

[查看深色主题](docs/images/readme-page-dark-zh.png) · [下载 TCP 示例 HTML（无需安装）](docs/demo/)

## 组件画廊

### 指标卡

发布、实验或季度小结，最重要的数字放在一排。用 <code>&#96;&#96;&#96;stats</code> 开头，每项一行，例如 `14 | PRs merged | +3 vs week 10`。

![一排四张发布指标卡](docs/images/readme-stats.png)

### 标签页

把同一件事的不同视图放在一起。在标题后加标记，例如 `### Setup {tab}`；几段代码也能用末尾的 `{tabs}` 合成一个标签组。

![设置与验证标签页](docs/images/readme-tabs.png)

### 折叠段落

正文先讲重点，读者想看细节时再展开。用 `### Recovery {fold open}` 创建默认展开的段落。

![展开后的恢复说明](docs/images/readme-fold.png)

### 方案对比

在同一排摆开选项、利弊和推荐理由。用 <code>&#96;&#96;&#96;compare</code> 开头；推荐项的标题可以写成 `* A · Stage the rollout | Small change`。

![两个发布方案与各自取舍](docs/images/readme-compare.png)

### 审查旁注

意见贴在对应代码旁边，不用在正文里反查行号。在代码后写 <code>&#96;&#96;&#96;review</code> 块，例如 `13 blocking: Check job safety before retrying`。

![跟代码行对齐的三条审查意见](docs/images/readme-review.png)

### 任务和标签

给任务加负责人和日期，也能在段落里直接标状态。试试 `- [ ] Add retry test | Devon | Mar 21` 或 `[[Ready|ok]]`。

![带负责人和状态标签的任务清单](docs/images/readme-tasks.png)

### 图表

一张小数据表就能画出带图例和数值标签的图。柱状图用 <code>&#96;&#96;&#96;chart bar unit=ms</code> 开头。

![比较各环节中位与 p95 延迟的柱状图](docs/images/readme-chart.png)

### 流程和时序

写下谁向谁发了什么，不用手动摆箭头。在 <code>&#96;&#96;&#96;sequence</code> 块里写 `Build -> Gate: Publish the artifact`。

![发布时涉及三个环节的时序图](docs/images/readme-diagram.png)

### 代码差异

只看改动，不必打开整份文件。用 <code>&#96;&#96;&#96;diff js title="retry.js"</code> 开头，改动行用 `+` 或 `-` 标记。

![显示一行删除和一行新增的差异卡片](docs/images/readme-diff.png)

### 表格

从普通 Markdown 表格写起。想让风险程度一眼可见，就在单元格写 `risk:med Staged deployment` 这样的标记。

![用低中高三种颜色标记风险的表格](docs/images/readme-table.png)

[画廊草稿](docs/fork/samples/all-components.md)收录了上面的全部例子。[完整示例](examples/workflows/)包含一份上线报告和一份跨文件代码审查。[语法手册](docs/reference.md)还有其他组件和选项。

## 讲解视频

给画面加上旁白，播放器就会按节奏展开内容、点亮讲到的元素。读者可以跳到任意章节，一个 HTML 文件就能离线播放。配音与视频导出见[视频指南](docs/video.md)。

![带服务器高亮和字幕的 TCP 时序画面](docs/images/readme-video-sequence-zh.png)

[查看视频标题卡](docs/images/readme-video-title-zh.png)

```bash
am video examples/video-tcp.en.md --voice off --no-open -o tcp-video.html
```

## 主题

页面和视频默认用 Claude，都有浅色和深色。页面工具栏可以切主题：Blueprint 像图纸，shadcn 适合卡片，Paper 适合长文。视频另有 3b1b。想用自己的配色，写一份[主题文件](docs/reference.md#your-own-theme)。

## 安装

使用 Node.js 20 或更新版本。每个 Agent 只选一种安装方式。

### 安装技能

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

在 Claude Code 中，用同一个 skill，指定安装目标：

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y -a claude-code
```

想让 Agent 帮你安装，就把[安装指南](INSTALL.md)发给它。

### 手动安装

克隆仓库后，直接运行自带的命令行工具。试这个例子不用安装依赖。

```bash
git clone https://github.com/kunkun9527/reply-as-artifact.git
cd reply-as-artifact
node skills/answer-me-with-html/scripts/am.mjs render examples/tcp.en.md --no-open -o tcp.html
```

## 使用方法

可以直接让 Agent 用网页讲一个主题，也可以自己改 Markdown 草稿再渲染。页面里能切换主题、写批注、复制草稿、导出图片。

```bash
node skills/answer-me-with-html/scripts/am.mjs render draft.md --no-open -o answer.html
node skills/answer-me-with-html/scripts/am.mjs help format
```

同一份 Markdown 可以选用[报告或审查版式](docs/fork/artifact-layouts.md)。修改时可以[只读、只改一个面板](docs/fork/panel-inspect.md)，忘了写法则查[组件速查](docs/fork/brief-component-help.md)。

### 高频模式

把这段话放进 Agent 的全局规则。该出页面的回答就不用每次再叮嘱：

> 帮我打开 Answer me with HTML 的高频模式：在你的全局规则文件里加一条规则——"[answer-me-with-html always-on] 只要回复里给出了结论、总结、方案、对比、评审或讲解，就同时用 answer-me-with-html skill 生成一页 HTML（日常结论用 2～4 个面板），先渲染页面，再写文字回复，回复最后按 SKILL.md 对当前宿主的要求附上页面链接，不要先写文字再渲染。哪怕回答很短也要出，不要因为答案不长就跳过。渲染时加 --no-open，不要弹出浏览器。闲聊、没有结论的一两句话、纯命令输出、我要求纯文本时除外。另外，子 Agent 向父 Agent 汇报属于内部材料，不是给用户的回复：按父 Agent 的要求返回完整结论与证据，除了任务明确要求出页面，否则不要生成页面。"

## 设置和更新

用 `am config` 改默认主题和显示模式。更新时只用与你原来安装方式对应的那条命令。

```bash
am config set theme claude
am config set mode light
npx -y skills update answer-me-with-html -y
```

## 开发

装好依赖就能跑测试。从源码构建命令行包，和基线对照渲染结果。重新生成 README 截图要用 Node.js 22 或更新版本，以及 Chrome。

```bash
npm ci
npm run build
npm test
npm run snapshot
node scripts/readme-demo.mjs
node scripts/readme-shots.mjs
```

开发流程详见[贡献指南](CONTRIBUTING.md)。

## 许可证

MIT。本项目基于 [QingYunA/answer-me-with-html](https://github.com/QingYunA/answer-me-with-html)。
