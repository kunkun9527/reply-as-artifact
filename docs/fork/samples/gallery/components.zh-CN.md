# 组件用法与示例

[返回 README 组件画廊](../../../../README.zh-CN.md#组件画廊)

这里的截图全部由对应的 Markdown 实际渲染。点“原始 Markdown”可以打开完整夹具。

## stats

**指标卡** · 把关键数字和变化并排放在一条里。

![指标卡的实际渲染效果](../../../images/gallery/stats.png)

**Markdown 草稿** · [原始文件](stats.md)

````markdown
```stats
5% | Live traffic | First canary cohort
99.98% | Success rate | Above the 99.95% target {ok}
147 ms | p95 latency | Baseline 141 ms
*1 | Open issue | Queue lag needs review {warn}
```
````

## chart

**条形图、折线图和饼图** · 按项目对比、看时间趋势或展示占比。

![条形图、折线图和饼图的实际渲染效果](../../../images/gallery/chart.png)

**Markdown 草稿** · [原始文件](chart.md)

````markdown
```chart bar horizontal unit=ms
       | Baseline | Canary
Search | 106      | 112
Write  | 141      | 147
* Retry | 182      | 196
```
````

## limits

**限值条** · 把实测值和上限放在同一把尺上。

![限值条的实际渲染效果](../../../images/gallery/limits.png)

**Markdown 草稿** · [原始文件](limits.md)

````markdown
```limits
Write latency | 147 / 180 | ms | p95
Error rate | 0.02 / 0.05 | % | Last 15 min
Queue lag | 42 / 30 | s | Pause expansion
```
````

## kv

**键值信息格** · 把元数据和简短事实排成紧凑的信息格。

![键值信息格的实际渲染效果](../../../images/gallery/kv.png)

**Markdown 草稿** · [原始文件](kv.md)

````markdown
```kv cols=2
* Release: Retry policy · phase 1
Owner: Gateway team
Window: Tue 14:00–16:00 UTC
Audience: 5% of live traffic
Rollback: Turn off the policy flag
```
````

## table

**表格** · 按列对照结构化信息。

![表格的实际渲染效果](../../../images/gallery/table.png)

**Markdown 草稿** · [原始文件](table.md)

````markdown
| Gate | Status | Evidence |
|---|---|---|
| Request errors | ok | 0.02%, below the 0.05% limit |
| Tail latency | ok | 147 ms p95, below 180 ms |
| Queue lag | warn | 42 s, above the 30 s limit |
````

## tableOptions

**可排序、可筛选的表格** · 读者可以按列排序，也可以筛行，无需修改草稿。

![可排序、可筛选的表格的实际渲染效果](../../../images/gallery/tableOptions.png)

**Markdown 草稿** · [原始文件](tableOptions.md)

````markdown
| Cohort | Region | Traffic % | Queue lag (s) |
|---|---|---:|---:|
| Canary EU | EU | 2 | 42 |
| Canary US | US | 3 | 19 |
| Control EU | EU | 45 | 11 |
| Control US | US | 50 | 9 |

{table sort filter}
````

## compare

**对比卡** · 把推荐方案和其他选项的取舍摆在一起。

![对比卡的实际渲染效果](../../../images/gallery/compare.png)

**Markdown 草稿** · [原始文件](compare.md)

````markdown
```compare
* Hold at 5% | Recommended
+ Keeps the retry policy in live use while we measure the queue.
- Delays wider rollout.
~ Review again when lag stays below 30 seconds.
Roll back | Fastest reset
+ Removes the new retry load at once.
- Gives up live evidence until the next canary.
~ Use if the queue keeps growing.
```
````

## ask

**读者选择** · 让读者选一个方案，用 Reply 收回答案。

![读者选择的实际渲染效果](../../../images/gallery/ask.png)

**Markdown 草稿** · [原始文件](ask.md)

````markdown
```ask cards
What should happen after the next 15-minute check?
* Hold at 5% | Keep observing if queue lag is stable.
- Roll back | Disable retries if lag continues to grow.
- Expand to 10% | Proceed only if every gate is clear.
```
````

## sequence

**时序图** · 按顺序跟踪参与者之间的消息。

![时序图的实际渲染效果](../../../images/gallery/sequence.png)

**Markdown 草稿** · [原始文件](sequence.md)

````markdown
```sequence num
== Accepted delivery ==
Queue -> Worker: Job 42
Worker -> Ledger: Lookup job 42
Ledger --> Worker: No receipt
Worker -> Provider: Send with key 42
Provider --> Worker: Receipt P91
Worker -> Ledger: Record receipt P91
Worker --> Queue: Acknowledge job 42
```
````

## flow

**流程图与架构图** · 表示依赖、分支和方向，不用手摆坐标。

![流程图与架构图的实际渲染效果](../../../images/gallery/flow.png)

**Markdown 草稿** · [原始文件](flow.md)

````markdown
```flow LR
(Queued job) -> {Receipt recorded?}
{Receipt recorded?} -> (Acknowledge): Yes
{Receipt recorded?} -> *Send with stable key: No
*Send with stable key -> [(Receipt ledger)]: Save receipt
[(Receipt ledger)] -> (Acknowledge)
```
````

## state

**状态图** · 标出哪些事件会让系统在状态之间切换。

![状态图的实际渲染效果](../../../images/gallery/state.png)

**Markdown 草稿** · [原始文件](state.md)

````markdown
```state LR
[*] -> Queued
Queued -> In flight: Worker claims
In flight -> Delivered: Receipt saved
In flight -> Deferred: Rate limited
Deferred -> Queued: Timer fires
Delivered -> [*]: Queue ack
```
````

## tree

**树与层级图** · 展示目录、分类树或组织层级。

![树与层级图的实际渲染效果](../../../images/gallery/tree.png)

**Markdown 草稿** · [原始文件](tree.md)

````markdown
```tree list
Notification service
  Worker | Claims jobs and saves receipts
    Delivery | Sends with a stable key
    Retry | Backs off after a rate limit
  Ledger | Stores one receipt per job
  Runbook | Defines rollout and rollback gates
```
````

## timeline

**时间线** · 按先后排出阶段和里程碑。

![时间线的实际渲染效果](../../../images/gallery/timeline.png)

**Markdown 草稿** · [原始文件](timeline.md)

````markdown
```timeline
Mon | Shadow | Compare receipts without sending
* Tue | Canary | Send for 5% of jobs
Thu | Expand | Increase to 25% after 24 h without duplicates
Fri | Complete | Keep rollback ready for one day
```
````

## er

**实体关系图** · 同时展示实体、字段和关系基数。

![实体关系图的实际渲染效果](../../../images/gallery/er.png)

**Markdown 草稿** · [原始文件](er.md)

````markdown
```er LR
Job
  id UUID PK
  recipient string
  queued_at timestamp
Receipt
  id UUID PK
  job_id UUID FK
  provider_id string UK
  accepted_at timestamp
Job 1--0..1 Receipt: has
```
````

## class

**UML 类图** · 呈现接口、方法和类之间的关系。

![UML 类图的实际渲染效果](../../../images/gallery/class.png)

**Markdown 草稿** · [原始文件](class.md)

````markdown
```class LR
class DeliveryWorker
  +deliver(job: Job): Receipt
interface Provider
  +send(key: string): Receipt
interface Ledger
  +find(jobId: string): Receipt
  +save(receipt: Receipt): void
DeliveryWorker ..> Provider: sends
DeliveryWorker ..> Ledger: records
```
````

## api

**API 与 RPC 契约** · 列出端点、参数、请求与响应结构。

![API 与 RPC 契约的实际渲染效果](../../../images/gallery/api.png)

**Markdown 草稿** · [原始文件](api.md)

````markdown
```api
POST /notifications
headers
  Idempotency-Key string required
request Notification
  recipient string required
  body string required
response 202 Delivery
  job_id string required
  status string required
response 409 Conflict
  message string required
```
````

## steps

**分步讲解** · 按图里的节点逐步讲，有需要时关联代码行。

![分步讲解的实际渲染效果](../../../images/gallery/steps.png)

**Markdown 草稿** · [原始文件](steps.md)

````markdown
```flow LR
Claim -> Look up receipt
Look up receipt -> Send
Send -> Record receipt
Record receipt -> Acknowledge
```
```steps
Claim: Take a job from the queue with a visibility timeout.
Look up receipt: Skip the send if the ledger already has a receipt.
Send: Use the job ID as the provider's idempotency key.
Record receipt: Save proof before acknowledging the job.
Acknowledge: Remove the job from the queue only after the save.
```
````

## changes

**图中的变更标记** · 在支持的图里标记新增、删除和改动。

![图中的变更标记的实际渲染效果](../../../images/gallery/changes.png)

**Markdown 草稿** · [原始文件](changes.md)

````markdown
```flow LR
- Worker -> Provider: Send without key
+ Worker -> Keyed send: Use job ID
+ Keyed send -> Provider: Send with key
+ Provider -> Receipt ledger: Return receipt
~ Worker
```
````

## code

**代码与命令** · 用语言高亮显示可运行的代码和终端命令。

![代码与命令的实际渲染效果](../../../images/gallery/code.png)

**Markdown 草稿** · [原始文件](code.md)

````markdown
```js title="retry-delay.js" start=12 hl=13
export function retryDelay(attempt) {
  return Math.min(100 * 2 ** attempt, 2_000);
}
```
````

## quote

**源文件摘录** · 直接摘出真实文件的行，不让模型重抄。

![源文件摘录的实际渲染效果](../../../images/gallery/quote.png)

**Markdown 草稿** · [原始文件](quote.md)

````markdown
```js src=examples/workflows/queue-retry-fixture/ledger.js lines=2-7 hl=5
```
````

## diff

**代码差异** · 连同上下文查看新增与删除。

![代码差异的实际渲染效果](../../../images/gallery/diff.png)

**Markdown 草稿** · [原始文件](diff.md)

````markdown
```diff js title="retry-policy.js"
 const policy = {
-  timeoutMs: 300,
+  timeoutMs: 800,
   maxAttempts: 2,
 };
```
````

## review

**逐行代码审查** · 把发现贴到对应的行或变更块旁边。

![逐行代码审查的实际渲染效果](../../../images/gallery/review.png)

**Markdown 草稿** · [原始文件](review.md)

````markdown
```js title="queue-worker.js" start=14
export async function run(job) {
  return job.send().catch(() => job.send());
}
```
```review
15 blocking: Reuse the original delivery ID on every attempt.
15 question: Which errors are safe to retry?
```
````

## annot

**逐词旁注** · 直接解释一个词句的意思，或指出为什么要改。

![逐词旁注的实际渲染效果](../../../images/gallery/annot.png)

**Markdown 草稿** · [原始文件](annot.md)

````markdown
```annot
# Release note | Before approval
Retry the message only after [a temporary error]{Timeouts and service errors} and reuse [the delivery ID]{The receiver checks this value for duplicates}.
> A validation error needs a fix, not another attempt.
```
````

## image

**图片** · 把已有截图或插图放进页面，并加上说明。

![图片的实际渲染效果](../../../images/gallery/image.png)

**Markdown 草稿** · [原始文件](image.md)

````markdown
![Latency by stage, with median and p95 shown together](../../../images/readme-chart.png)
````

## math

**公式** · 在正文里写行内公式或独立公式。

![公式的实际渲染效果](../../../images/gallery/math.png)

**Markdown 草稿** · [原始文件](math.md)

````markdown
Wait twice as long after each failure, up to two seconds.

$$
d_n = \min(100\cdot 2^n,\;2000)\;\mathrm{ms}
$$

For attempt zero, the delay is $d_0=100$ ms.
````

## html-svg

**自定义 HTML 或 SVG** · 内置组件不合适时可嵌入自定义标记；内嵌 HTML 脚本不会运行。

![自定义 HTML 或 SVG的实际渲染效果](../../../images/gallery/html-svg.png)

**Markdown 草稿** · [原始文件](html-svg.md)

````markdown
```html
<div><strong>Release window</strong> <time datetime="09:00">09:00 UTC</time></div>
```

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 88" width="440" height="88" role="img" aria-label="Build, review, then release">
  <g fill="#f5e5d9" stroke="#a86249">
    <rect x="10" y="16" width="102" height="48" rx="9"/>
    <rect x="169" y="16" width="102" height="48" rx="9"/>
    <rect x="328" y="16" width="102" height="48" rx="9"/>
  </g>
  <path d="M112 40h57l-7-5m7 5-7 5M271 40h57l-7-5m7 5-7 5" fill="none" stroke="#a86249" stroke-width="2"/>
  <g fill="#482e24" text-anchor="middle" font-family="system-ui" font-size="15">
    <text x="61" y="45">Build</text>
    <text x="220" y="45">Review</text>
    <text x="379" y="45">Release</text>
  </g>
</svg>
```
````

## callout

**结论与提示框** · 把结论、说明或警告从正文里提出来。

![结论与提示框的实际渲染效果](../../../images/gallery/callout.png)

**Markdown 草稿** · [原始文件](callout.md)

````markdown
```callout warn Do not expand the pilot yet
One device lost an upload during a Wi-Fi handoff. Keep overnight staff on the old screen until the device passes 20 forced handoffs without losing a scan.
```

Day shift can keep using the pilot. Keep the logs from any device that needs a rescan.
````

## tabs

**标签页** · 在相关小节或不同代码视图之间切换。

![标签页的实际渲染效果](../../../images/gallery/tabs.png)

**Markdown 草稿** · [原始文件](tabs.md)

````markdown
Choose the instructions for the device you are testing.

### Handheld scanner {tab}

1. Open **Settings → Pilot features**.
2. Turn on **New scan screen**.
3. Scan the blue training label. Wait for **Upload confirmed** before leaving the screen.

### Packing station {tab}

1. Open **Station tools → Scan mode**.
2. Choose **Pilot** and reload the station page.
3. Scan the blue training label. Check that the scan appears in the station log.
````

## fold

**折叠小节** · 收起背景和细节，保留需要时展开的入口。

![折叠小节的实际渲染效果](../../../images/gallery/fold.png)

**Markdown 草稿** · [原始文件](fold.md)

````markdown
Stop the release if any scan is lost during a Wi-Fi handoff. The shift lead can switch the affected aisle back without closing the whole pilot.

### How to switch back {fold open}

1. Open **Pilot settings** and select the affected aisle.
2. Choose **Use old scan screen**.
3. Check that the next training scan appears in the upload log.
````

## task

**任务清单** · 把待办、负责人和日期写在一起。

![任务清单的实际渲染效果](../../../images/gallery/task.png)

**Markdown 草稿** · [原始文件](task.md)

````markdown
Finish the rollback drill before the pilot opens to another aisle.

- [x] Capture the old-screen baseline | Mira | Jun 3
- [x] Label the pilot devices | Noor | Jun 5
- [ ] Time a rollback on a spare scanner | Devon | Jun 6
- [ ] Run the overnight Wi-Fi test | Mira | Jun 8
````

## tag

**行内标签** · 直接在相关文字旁标明状态。

![行内标签的实际渲染效果](../../../images/gallery/tag.png)

**Markdown 草稿** · [原始文件](tag.md)

````markdown
The shift lead can read the release status without opening the logs.

- **Morning shift** [[Ready|ok]]: supervisors finished the training run.
- **Day shift** [[Pilot|accent]]: east aisle only until the next rate check.
- **Night shift** [[Hold|warn]]: the Wi-Fi test is still open.
- **Old scanner model** [[Blocked|err]]: the new screen does not load.
````

## risk

**风险标记** · 在表格单元格里直接标出风险等级。

![风险标记的实际渲染效果](../../../images/gallery/risk.png)

**Markdown 草稿** · [原始文件](risk.md)

````markdown
Close the two higher risks before opening the west aisle.

| Release risk | Level | Evidence to close |
| --- | --- | --- |
| Upload lost at Wi-Fi handoff | risk:high | 20 forced handoffs without a lost scan |
| Rollback takes too long | risk:med | Switch back in under two minutes |
| Training scans skew the rate | risk:low | Match the report count to 30 tagged scans |
````
