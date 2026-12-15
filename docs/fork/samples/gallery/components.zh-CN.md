# 组件用法与示例

[返回 README 组件画廊](../../../../README.zh-CN.md#组件画廊)

这里的截图全部由对应的 Markdown 实际渲染。点“原始 Markdown”可以打开完整夹具。

## ask

**读者选择** · 让读者选一个方案，用 Reply 收回答案。

![读者选择的实际渲染效果](../../../images/gallery/ask-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/ask.md)

````markdown
```ask cards
下一轮 15 分钟检查后，该采取哪一步？
* 保持 5% 灰度 | 积压稳定时继续观察。
- 回滚 | 积压继续增加时停止重试。
- 扩到 10% | 仅在所有发布门槛通过后执行。
```
````

## mockup

**可点原型** · 走一遍流程，并批注屏幕上的具体元素。

![可点原型的实际渲染效果](../../../images/gallery/mockup-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/mockup.md)

````markdown
```mockup
# 购物车
降噪耳机 × 1 · ¥899
配送至上海 · 包邮
去核对 -> 核对
# 核对
招商银行卡 尾号 4242
确认支付 -> 完成
返回购物车 -> 购物车
# 完成
订单已提交 · 周四送达
再逛逛 -> 购物车
```
````

## interview

**采访表单** · 收集排序、评分与有条件的追问答案。

![采访表单的实际渲染效果](../../../images/gallery/interview-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/interview.md)

````markdown
```interview
multi 这次要覆盖哪些端？ | 网页 | iOS | Android
if 1=iOS: text 最低支持哪个 iOS 版本？
rank 按重要程度排序 | 转化率 | 退款速度 | 开发成本
rate 现在的结账流程有多顺畅？
```
````

## what-if

**假设推演** · 拖动输入滑块，立即查看公式结果。

![假设推演的实际渲染效果](../../../images/gallery/what-if-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/what-if.md)

````markdown
```what-if
visits: 2000..20000 = 8400
rate: 60..90 = 74
price: 100..900 = 180
订单数 = visits * rate / 100
成交额 = visits * rate / 100 * price
```
````

## stats

**指标卡** · 把关键数字和变化并排放在一条里。

![指标卡的实际渲染效果](../../../images/gallery/stats-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/stats.md)

````markdown
```stats
5% | 在线流量 | 首批灰度用户
99.98% | 成功率 | 高于 99.95% 的目标 {ok}
147 ms | 第 95 百分位延迟 | 基线为 141 ms
*1 | 待处理问题 | 队列积压待复核 {warn}
```
````

## chart

**条形图、折线图和饼图** · 按项目对比、看时间趋势或展示占比。

![条形图、折线图和饼图的实际渲染效果](../../../images/gallery/chart-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/chart.md)

````markdown
```chart bar horizontal unit=ms
     | 基线 | 灰度
搜索 | 106  | 112
写入 | 141  | 147
* 重试 | 182  | 196
```
````

## limits

**限值条** · 把实测值和上限放在同一把尺上。

![限值条的实际渲染效果](../../../images/gallery/limits-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/limits.md)

````markdown
```limits
写入延迟 | 147 / 180 | ms | 第 95 百分位
错误率 | 0.02 / 0.05 | % | 最近 15 分钟
队列积压 | 42 / 30 | s | 暂停放量
```
````

## kv

**键值信息格** · 把元数据和简短事实排成紧凑的信息格。

![键值信息格的实际渲染效果](../../../images/gallery/kv-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/kv.md)

````markdown
```kv cols=2
* 发布内容: 重试策略第一阶段
负责人: 网关组
发布窗口: 周二 14:00–16:00（协调世界时）
覆盖范围: 5% 的线上流量
回滚方法: 关闭新策略开关
```
````

## table

**表格** · 按列对照结构化信息。

![表格的实际渲染效果](../../../images/gallery/table-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/table.md)

````markdown
| 发布门槛 | 状态 | 实测依据 |
|---|---|---|
| 请求错误率 | ok | 0.02%，低于 0.05% |
| 尾部延迟 | ok | 第 95 百分位为 147 毫秒，低于 180 毫秒 |
| 队列积压 | warn | 42 秒，高于 30 秒上限 |
````

## tableOptions

**可排序、可筛选的表格** · 读者可以按列排序，也可以筛行，无需修改草稿。

![可排序、可筛选的表格的实际渲染效果](../../../images/gallery/tableOptions-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/tableOptions.md)

````markdown
| 组别 | 区域 | 流量占比 % | 队列积压（秒） |
|---|---|---:|---:|
| 欧洲灰度组 | 欧洲 | 2 | 42 |
| 北美灰度组 | 北美 | 3 | 19 |
| 欧洲对照组 | 欧洲 | 45 | 11 |
| 北美对照组 | 北美 | 50 | 9 |

{table sort filter}
````

## compare

**对比卡** · 把推荐方案和其他选项的取舍摆在一起。

![对比卡的实际渲染效果](../../../images/gallery/compare-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/compare.md)

````markdown
```compare
* 保持 5% 灰度 | 推荐
+ 继续从线上收集队列和重试数据。
- 延后全量发布。
~ 积压持续低于 30 秒时再评估。
回滚 | 最快止损
+ 立即撤下新的重试负载。
- 下次试点前没有新的线上证据。
~ 队列继续积压时执行。
```
````

## sequence

**时序图** · 按顺序跟踪参与者之间的消息。

![时序图的实际渲染效果](../../../images/gallery/sequence-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/sequence.md)

````markdown
```sequence num
== 投递成功 ==
队列 -> 执行器: 取任务 42
执行器 -> 台账: 查找任务 42
台账 --> 执行器: 暂无回执
执行器 -> 发送服务: 按任务号去重发送
发送服务 --> 执行器: 返回回执 91
执行器 -> 台账: 保存回执 91
执行器 --> 队列: 确认任务完成
```
````

## flow

**流程图与架构图** · 表示依赖、分支和方向，不用手摆坐标。

![流程图与架构图的实际渲染效果](../../../images/gallery/flow-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/flow.md)

````markdown
```flow LR
(取出任务) -> {已有回执？}
{已有回执？} -> (确认完成): 是
{已有回执？} -> *按任务号发送: 否
*按任务号发送 -> [(回执台账)]: 保存回执
[(回执台账)] -> (确认完成)
```
````

## state

**状态图** · 标出哪些事件会让系统在状态之间切换。

![状态图的实际渲染效果](../../../images/gallery/state-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/state.md)

````markdown
```state LR
[*] -> 排队
排队 -> 投递中: 执行器领单
投递中 -> 已投递: 保存回执
投递中 -> 等待重试: 触发限流
等待重试 -> 排队: 等待结束
已投递 -> [*]: 确认完成
```
````

## tree

**树与层级图** · 展示目录、分类树或组织层级。

![树与层级图的实际渲染效果](../../../images/gallery/tree-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/tree.md)

````markdown
```tree list
通知服务
  执行器 | 领取任务、保存回执
    投递模块 | 按任务号去重发送
    重试模块 | 限流后退避重试
  台账 | 每个任务只记一份回执
  值班手册 | 明确放量与回滚条件
```
````

## timeline

**时间线** · 按先后排出阶段和里程碑。

![时间线的实际渲染效果](../../../images/gallery/timeline-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/timeline.md)

````markdown
```timeline
周一 | 影子测试 | 只比对回执，不实际发送
* 周二 | 灰度试点 | 开放 5% 流量
周四 | 扩大覆盖 | 连续 24 小时无重复投递时增至 25%
周五 | 完成切换 | 保留回滚通道一天
```
````

## er

**实体关系图** · 同时展示实体、字段和关系基数。

![实体关系图的实际渲染效果](../../../images/gallery/er-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/er.md)

````markdown
```er LR
投递任务
  编号 UUID PK
  收件人 文本
  入队时间 时间戳
投递回执
  编号 UUID PK
  任务编号 UUID FK
  服务回执号 文本 UK
  接收时间 时间戳
投递任务 1--0..1 投递回执: 产生
```
````

## class

**UML 类图** · 呈现接口、方法和类之间的关系。

![UML 类图的实际渲染效果](../../../images/gallery/class-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/class.md)

````markdown
```class LR
class 投递执行器
  +投递(任务: 任务): 回执
interface 发送服务
  +发送(任务编号: 文本): 回执
interface 回执台账
  +查询(任务编号: 文本): 回执
  +保存(回执: 回执): 无
投递执行器 ..> 发送服务: 发送
投递执行器 ..> 回执台账: 记录
```
````

## api

**API 与 RPC 契约** · 列出端点、参数、请求与响应结构。

![API 与 RPC 契约的实际渲染效果](../../../images/gallery/api-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/api.md)

````markdown
使用任务编号防止同一通知被重复发送。

```api
POST /notifications
headers
  Idempotency-Key string required
request 投递通知
  收件人 string required
  内容 string required
response 202 已受理
  任务编号 string required
  状态 string required
response 409 编号冲突
  错误提示 string required
```
````

## steps

**分步讲解** · 按图里的节点逐步讲，有需要时关联代码行。

![分步讲解的实际渲染效果](../../../images/gallery/steps-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/steps.md)

````markdown
```flow LR
领取任务 -> 查询回执
查询回执 -> 发送通知
发送通知 -> 记录回执
记录回执 -> 确认完成
```
```steps
领取任务: 从队列中取出一条暂时只由当前执行器处理的任务。
查询回执: 台账已有回执，就跳过发送。
发送通知: 用任务编号阻止服务重复投递。
记录回执: 先保存投递凭证。
确认完成: 确认写入后，才从队列移除任务。
```
````

## changes

**图中的变更标记** · 在支持的图里标记新增、删除和改动。

![图中的变更标记的实际渲染效果](../../../images/gallery/changes-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/changes.md)

````markdown
```flow LR
- 执行器 -> 发送服务: 直接发送
+ 执行器 -> 去重发送: 使用任务号
+ 去重发送 -> 发送服务: 按任务号发送
+ 发送服务 -> 回执台账: 返回回执
~ 执行器
```
````

## code

**代码与命令** · 用语言高亮显示可运行的代码和终端命令。

![代码与命令的实际渲染效果](../../../images/gallery/code-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/code.md)

````markdown
失败后逐次加长等待时间，最长两秒。

```js title="retry-delay.js" start=12 hl=13
export function retryDelay(重试次数) {
  return Math.min(100 * 2 ** 重试次数, 2_000);
}
```
````

## quote

**源文件摘录** · 直接摘出真实文件的行，不让模型重抄。

![源文件摘录的实际渲染效果](../../../images/gallery/quote-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/quote.md)

````markdown
摘出源文件里的去重逻辑，不重新誊写代码。

```js src=docs/fork/samples/gallery/zh-CN/receipt-ledger.js lines=2-6 hl=4
```
````

## diff

**代码差异** · 连同上下文查看新增与删除。

![代码差异的实际渲染效果](../../../images/gallery/diff-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/diff.md)

````markdown
超时上限从 300 毫秒调到 800 毫秒，重试次数不变。

```diff js title="retry-policy.js"
 const 重试策略 = {
-  超时毫秒: 300,
+  超时毫秒: 800,
   最多尝试次数: 2,
 };
```
````

## review

**逐行代码审查** · 把发现贴到对应的行或变更块旁边。

![逐行代码审查的实际渲染效果](../../../images/gallery/review-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/review.md)

````markdown
```js title="queue-worker.js" start=14
export async function run(任务) {
  return 任务.发送().catch(() => 任务.发送());
}
```
```review
15 blocking: 每次重试都要复用原来的投递编号。
15 question: 哪些错误允许重试？
```
````

## annot

**逐词旁注** · 直接解释一个词句的意思，或指出为什么要改。

![逐词旁注的实际渲染效果](../../../images/gallery/annot-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/annot.md)

````markdown
```annot
# 发布说明 | 批准前
仅在遇到[暂时性错误]{例如超时或服务端错误}时重试，而且两次请求用[同一投递编号]{接收方据此拦截重复请求}。
> 校验错误应该修正请求，不应该重试。
```
````

## image

**图片** · 把已有截图或插图放进页面，并加上说明。

![图片的实际渲染效果](../../../images/gallery/image-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/image.md)

````markdown
上传趋势图后，可以在正文中配上图注。

![入队、写入、重试三个阶段的第 95 百分位延迟](latency.svg)
````

## math

**公式** · 在正文里写行内公式或独立公式。

![公式的实际渲染效果](../../../images/gallery/math-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/math.md)

````markdown
每次失败后把等待时间翻倍，最多等两秒。

$$
d_n = \min(100\cdot 2^n,\;2000)\;\mathrm{ms}
$$

第一次重试的等待时间为 $d_0=100$ 毫秒。
````

## html-svg

**自定义 HTML 或 SVG** · 内置组件不合适时可嵌入自定义标记；内嵌 HTML 脚本不会运行。

![自定义 HTML 或 SVG的实际渲染效果](../../../images/gallery/html-svg-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/html-svg.md)

````markdown
```html
<div><strong>放量窗口</strong> <time datetime="09:00">协调世界时 09:00</time></div>
```

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 88" width="440" height="88" role="img" aria-label="构建、审核、发布">
  <g fill="#f5e5d9" stroke="#a86249">
    <rect x="10" y="16" width="102" height="48" rx="9"/>
    <rect x="169" y="16" width="102" height="48" rx="9"/>
    <rect x="328" y="16" width="102" height="48" rx="9"/>
  </g>
  <path d="M112 40h57l-7-5m7 5-7 5M271 40h57l-7-5m7 5-7 5" fill="none" stroke="#a86249" stroke-width="2"/>
  <g fill="#482e24" text-anchor="middle" font-family="system-ui" font-size="15">
    <text x="61" y="45">构建</text>
    <text x="220" y="45">审核</text>
    <text x="379" y="45">发布</text>
  </g>
</svg>
```
````

## callout

**结论与提示框** · 把结论、说明或警告从正文里提出来。

![结论与提示框的实际渲染效果](../../../images/gallery/callout-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/callout.md)

````markdown
```callout warn 暂停放量
有一台设备在切换无线接入点时丢了一笔上传。切换 20 次且没有再丢记录之前，夜班继续使用旧界面。
```

白班可以继续试点。需要重扫时，保留设备日志。
````

## tabs

**标签页** · 在相关小节或不同代码视图之间切换。

![标签页的实际渲染效果](../../../images/gallery/tabs-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/tabs.md)

````markdown
选择你正在测试的设备，查看对应步骤。

### 手持扫码器 {tab}

1. 打开**设置 → 试点功能**。
2. 启用**新版扫码界面**。
3. 扫描蓝色训练标签，等到显示**上传成功**再离开。

### 打包工作站 {tab}

1. 打开**工作站工具 → 扫码模式**。
2. 选择**试点模式**，重新加载页面。
3. 扫描蓝色训练标签，到工作站日志确认记录。
````

## fold

**折叠小节** · 收起背景和细节，保留需要时展开的入口。

![折叠小节的实际渲染效果](../../../images/gallery/fold-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/fold.md)

````markdown
切换无线接入点时，只要丢了一笔扫描记录，就停止放量。班组长可以把受影响的通道切回旧界面，不用结束整个试点。

### 如何切回旧界面 {fold open}

1. 打开**试点设置**，选择受影响的通道。
2. 点**使用旧版扫码界面**。
3. 扫一张训练标签，确认上传日志出现了记录。
````

## task

**任务清单** · 把待办、负责人和日期写在一起。

![任务清单的实际渲染效果](../../../images/gallery/task-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/task.md)

````markdown
完成回滚演练后，才开放下一个通道。

- [x] 测出旧界面的基线 | 林敏 | 6 月 3 日
- [x] 给试点设备贴标签 | 陈宁 | 6 月 5 日
- [ ] 在备用扫码器上计时回滚 | 周凡 | 6 月 6 日
- [ ] 测试夜班无线漫游 | 林敏 | 6 月 8 日
````

## tag

**行内标签** · 直接在相关文字旁标明状态。

![行内标签的实际渲染效果](../../../images/gallery/tag-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/tag.md)

````markdown
班组长不用打开日志，也能知道各批次状态。

- **早班** [[就绪|ok]]：主管已完成训练演练。
- **白班** [[试点|accent]]：下次核对前只开放东侧通道。
- **夜班** [[暂缓|warn]]：无线漫游测试尚未结束。
- **旧型号扫码器** [[阻塞|err]]：新界面无法加载。
````

## risk

**风险标记** · 在表格单元格里直接标出风险等级。

![风险标记的实际渲染效果](../../../images/gallery/risk-zh.png)

**Markdown 草稿** · [原始文件](zh-CN/risk.md)

````markdown
先解决等级较高的两项风险，再开放西侧通道。

| 发布风险 | 等级 | 关闭条件 |
| --- | --- | --- |
| 无线漫游时丢失上传 | risk:high | 强制切换 20 次，无一条扫描记录丢失 |
| 回滚耗时太长 | risk:med | 两分钟内切回旧界面 |
| 训练记录干扰统计 | risk:low | 报表数量与带标签的 30 条记录一致 |
````
