# Component guide and examples

[Back to the README gallery](../../../../README.md#component-gallery)

Every screenshot on this page was rendered from its matching Markdown. The source link opens the exact fixture.

## ask

**Reader decisions** · Ask the reader to pick an option; Reply collects the answer.

![Rendered example: Reader decisions](../../../images/gallery/ask.png)

**Markdown draft** · [Source file](ask.md)

````markdown
```ask cards
What should happen after the next 15-minute check?
* Hold at 5% | Keep observing if queue lag is stable.
- Roll back | Disable retries if lag continues to grow.
- Expand to 10% | Proceed only if every gate is clear.
```
````

## mockup

**Clickable prototypes** · Try a flow and annotate a specific screen element.

![Rendered example: Clickable prototypes](../../../images/gallery/mockup.png)

**Markdown draft** · [Source file](mockup.md)

````markdown
```mockup
# Cart
Noise-cancelling headphones × 1 · $129
Ship to Seattle · free delivery
Review order -> Review
# Review
Visa ending 4242
Confirm and pay -> Done
Back to cart -> Cart
# Done
Order placed · arrives Thursday
Keep shopping -> Cart
```
````

## interview

**Interviews** · Collect ranked choices, scores and conditional follow-up answers.

![Rendered example: Interviews](../../../images/gallery/interview.png)

**Markdown draft** · [Source file](interview.md)

````markdown
```interview
multi Which platforms ship first? | Web | iOS | Android
if 1=iOS: text Oldest iOS version to support?
rank Rank by importance | Conversion | Refund speed | Build cost
rate How smooth is checkout today?
```
````

## what-if

**What-if sliders** · Change input values and see the formula result immediately.

![Rendered example: What-if sliders](../../../images/gallery/what-if.png)

**Markdown draft** · [Source file](what-if.md)

````markdown
```what-if
visits: 2000..20000 = 8400
rate: 60..90 = 74
price: 10..200 = 45
Orders = visits * rate / 100
Revenue = visits * rate / 100 * price
```
````

## stats

**Metric cards** · Key figures and changes in one strip.

![Rendered example: Metric cards](../../../images/gallery/stats.png)

**Markdown draft** · [Source file](stats.md)

````markdown
```stats
5% | Live traffic | First canary cohort
99.98% | Success rate | Above the 99.95% target {ok}
147 ms | p95 latency | Baseline 141 ms
*1 | Open issue | Queue lag needs review {warn}
```
````

## chart

**Bar, line and pie charts** · Turn rows into a comparison, a trend, or shares of a whole.

![Rendered example: Bar, line and pie charts](../../../images/gallery/chart.png)

**Markdown draft** · [Source file](chart.md)

````markdown
```chart bar horizontal unit=ms
       | Baseline | Canary
Search | 106      | 112
Write  | 141      | 147
* Retry | 182      | 196
```
````

## limits

**Values against limits** · Put a measured value and its limit on the same scale.

![Rendered example: Values against limits](../../../images/gallery/limits.png)

**Markdown draft** · [Source file](limits.md)

````markdown
```limits
Write latency | 147 / 180 | ms | p95
Error rate | 0.02 / 0.05 | % | Last 15 min
Queue lag | 42 / 30 | s | Pause expansion
```
````

## kv

**Key–value grid** · Give metadata and short facts a compact home.

![Rendered example: Key–value grid](../../../images/gallery/kv.png)

**Markdown draft** · [Source file](kv.md)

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

**Tables** · Compare structured facts in columns.

![Rendered example: Tables](../../../images/gallery/table.png)

**Markdown draft** · [Source file](table.md)

````markdown
| Gate | Status | Evidence |
|---|---|---|
| Request errors | ok | 0.02%, below the 0.05% limit |
| Tail latency | ok | 147 ms p95, below 180 ms |
| Queue lag | warn | 42 s, above the 30 s limit |
````

## tableOptions

**Sortable and filterable tables** · Let readers pick a column or search rows without changing the draft.

![Rendered example: Sortable and filterable tables](../../../images/gallery/tableOptions.png)

**Markdown draft** · [Source file](tableOptions.md)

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

**Option cards** · Give a recommendation and put each alternative’s trade-offs next to it.

![Rendered example: Option cards](../../../images/gallery/compare.png)

**Markdown draft** · [Source file](compare.md)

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

## sequence

**Sequence diagrams** · Follow messages between participants in order.

![Rendered example: Sequence diagrams](../../../images/gallery/sequence.png)

**Markdown draft** · [Source file](sequence.md)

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

**Flowcharts and architecture** · Show dependencies, choices, and direction without drawing coordinates.

![Rendered example: Flowcharts and architecture](../../../images/gallery/flow.png)

**Markdown draft** · [Source file](flow.md)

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

**State diagrams** · Show the events that move a system between states.

![Rendered example: State diagrams](../../../images/gallery/state.png)

**Markdown draft** · [Source file](state.md)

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

**Trees and hierarchies** · Lay out a directory, taxonomy, or organization.

![Rendered example: Trees and hierarchies](../../../images/gallery/tree.png)

**Markdown draft** · [Source file](tree.md)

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

**Timelines** · Put phases or milestones in order.

![Rendered example: Timelines](../../../images/gallery/timeline.png)

**Markdown draft** · [Source file](timeline.md)

````markdown
```timeline
Mon | Shadow | Compare receipts without sending
* Tue | Canary | Send for 5% of jobs
Thu | Expand | Increase to 25% after 24 h without duplicates
Fri | Complete | Keep rollback ready for one day
```
````

## er

**Entity relationships** · Show entities, fields, and cardinalities.

![Rendered example: Entity relationships](../../../images/gallery/er.png)

**Markdown draft** · [Source file](er.md)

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

**UML class diagrams** · Show interfaces, methods, and links between classes.

![Rendered example: UML class diagrams](../../../images/gallery/class.png)

**Markdown draft** · [Source file](class.md)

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

**API and RPC contracts** · List endpoints, parameters, requests, and response shapes.

![Rendered example: API and RPC contracts](../../../images/gallery/api.png)

**Markdown draft** · [Source file](api.md)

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

**Guided walkthroughs** · Walk through diagram nodes in order, with code lines when needed.

![Rendered example: Guided walkthroughs](../../../images/gallery/steps.png)

**Markdown draft** · [Source file](steps.md)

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

**Diagram change markers** · Mark additions, removals, and changes inside supported diagrams.

![Rendered example: Diagram change markers](../../../images/gallery/changes.png)

**Markdown draft** · [Source file](changes.md)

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

**Code and commands** · Display runnable snippets and terminal commands with language highlighting.

![Rendered example: Code and commands](../../../images/gallery/code.png)

**Markdown draft** · [Source file](code.md)

````markdown
```js title="retry-delay.js" start=12 hl=13
export function retryDelay(attempt) {
  return Math.min(100 * 2 ** attempt, 2_000);
}
```
````

## quote

**Source excerpts** · Quote the lines from an actual file instead of retyping them.

![Rendered example: Source excerpts](../../../images/gallery/quote.png)

**Markdown draft** · [Source file](quote.md)

````markdown
```js src=examples/workflows/queue-retry-fixture/ledger.js lines=2-7 hl=5
```
````

## diff

**Code diffs** · Read additions and removals in context.

![Rendered example: Code diffs](../../../images/gallery/diff.png)

**Markdown draft** · [Source file](diff.md)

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

**Inline code review** · Attach a finding to the line or hunk it describes.

![Rendered example: Inline code review](../../../images/gallery/review.png)

**Markdown draft** · [Source file](review.md)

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

**Phrase annotations** · Explain what a specific phrase means or why it should change.

![Rendered example: Phrase annotations](../../../images/gallery/annot.png)

**Markdown draft** · [Source file](annot.md)

````markdown
```annot
# Release note | Before approval
Retry the message only after [a temporary error]{Timeouts and service errors} and reuse [the delivery ID]{The receiver checks this value for duplicates}.
> A validation error needs a fix, not another attempt.
```
````

## image

**Images** · Include an existing screenshot or illustration with a caption.

![Rendered example: Images](../../../images/gallery/image.png)

**Markdown draft** · [Source file](image.md)

````markdown
![Latency by stage, with median and p95 shown together](../../../images/readme-chart.png)
````

## math

**Equations** · Write inline or display math in the prose.

![Rendered example: Equations](../../../images/gallery/math.png)

**Markdown draft** · [Source file](math.md)

````markdown
Wait twice as long after each failure, up to two seconds.

$$
d_n = \min(100\cdot 2^n,\;2000)\;\mathrm{ms}
$$

For attempt zero, the delay is $d_0=100$ ms.
````

## html-svg

**Custom HTML or SVG** · Embed the markup when a built-in component does not fit. Embedded HTML scripts do not run.

![Rendered example: Custom HTML or SVG](../../../images/gallery/html-svg.png)

**Markdown draft** · [Source file](html-svg.md)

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

**Callouts** · Pull a conclusion, note, or warning out of the text.

![Rendered example: Callouts](../../../images/gallery/callout.png)

**Markdown draft** · [Source file](callout.md)

````markdown
```callout warn Do not expand the pilot yet
One device lost an upload during a Wi-Fi handoff. Keep overnight staff on the old screen until the device passes 20 forced handoffs without losing a scan.
```

Day shift can keep using the pilot. Keep the logs from any device that needs a rescan.
````

## tabs

**Tabs** · Let readers switch between related sections or code views.

![Rendered example: Tabs](../../../images/gallery/tabs.png)

**Markdown draft** · [Source file](tabs.md)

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

**Collapsible sections** · Keep the page short without dropping background or details.

![Rendered example: Collapsible sections](../../../images/gallery/fold.png)

**Markdown draft** · [Source file](fold.md)

````markdown
Stop the release if any scan is lost during a Wi-Fi handoff. The shift lead can switch the affected aisle back without closing the whole pilot.

### How to switch back {fold open}

1. Open **Pilot settings** and select the affected aisle.
2. Choose **Use old scan screen**.
3. Check that the next training scan appears in the upload log.
````

## task

**Task checklists** · Keep track of tasks, owners, and dates.

![Rendered example: Task checklists](../../../images/gallery/task.png)

**Markdown draft** · [Source file](task.md)

````markdown
Finish the rollback drill before the pilot opens to another aisle.

- [x] Capture the old-screen baseline | Mira | Jun 3
- [x] Label the pilot devices | Noor | Jun 5
- [ ] Time a rollback on a spare scanner | Devon | Jun 6
- [ ] Run the overnight Wi-Fi test | Mira | Jun 8
````

## tag

**Inline labels** · Mark status right where it matters.

![Rendered example: Inline labels](../../../images/gallery/tag.png)

**Markdown draft** · [Source file](tag.md)

````markdown
The shift lead can read the release status without opening the logs.

- **Morning shift** [[Ready|ok]]: supervisors finished the training run.
- **Day shift** [[Pilot|accent]]: east aisle only until the next rate check.
- **Night shift** [[Hold|warn]]: the Wi-Fi test is still open.
- **Old scanner model** [[Blocked|err]]: the new screen does not load.
````

## risk

**Risk markers** · Show the level of a risk in a table cell.

![Rendered example: Risk markers](../../../images/gallery/risk.png)

**Markdown draft** · [Source file](risk.md)

````markdown
Close the two higher risks before opening the west aisle.

| Release risk | Level | Evidence to close |
| --- | --- | --- |
| Upload lost at Wi-Fi handoff | risk:high | 20 forced handoffs without a lost scan |
| Rollback takes too long | risk:med | Switch back in under two minutes |
| Training scans skew the rate | risk:low | Match the report count to 30 tagged scans |
````
