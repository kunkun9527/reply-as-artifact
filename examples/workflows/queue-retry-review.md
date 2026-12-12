---
title: Notification retry review
subtitle: Follow the worker and its ledger before deciding whether to merge
eyebrow: Code review · Synthetic example
template: doc
theme: claude
lang: en
---
Request changes. This patch stops a replay after the send is recorded. It can still send twice if the process stops between provider acceptance and the ledger write.

## Where the retry goes

```flow TB
Broker -> Worker: delivers job
Worker -> Ledger: checks job ID
Worker -> Provider: sends notification
```

The broker can deliver the same job ID again until it receives an acknowledgment. At `queue-retry-fixture/worker.js:5-7`, the send, record, and acknowledgment are separate awaits.

## Worker change under review

```diff file=queue-retry-fixture/worker.js
@@ -1,5 +1,8 @@
 // Synthetic candidate: the broker may redeliver an unacknowledged job.
-export async function onJob(job, { send, queue }) {
+export async function onJob(job, { ledger, send, queue }) {
+  if (await ledger.has(job.id)) return queue.ack(job.id);
+
   await send(job);
+  await ledger.markSent(job.id);
   return queue.ack(job.id);
 }
```
```review
5-6 blocking: If the provider accepts line 5 and the process stops before line 6, the retry sends again. Pass the stable job ID to the provider as an idempotency key and verify its retention period.
7 nice: Keep the acknowledgment after the ledger write. A retry after that write can now acknowledge without sending.
```

## What the ledger can guarantee

```js src=queue-retry-fixture/ledger.js lines=2-7 hl=5
```

A unique row prevents duplicate ledger entries, not duplicate messages. At `queue-retry-fixture/ledger.js:4-5`, the lookup and insert each act on the local store. Two workers can both see a missing row before either sends.

## Evidence to require before merge

### Crash after acceptance {tab}

Have a fake provider accept the job, then stop the worker before the write. Deliver the same job again with the same key. Expect one provider acceptance and a broker acknowledgment on the second attempt.

### Concurrent deliveries {tab}

Let two workers finish the ledger lookup before either calls the provider. Expect both calls to carry the same key and the provider to record one acceptance.

### Provider limits

If the provider expires keys before the final broker retry, cap that retry window or route old jobs to manual review. Without provider-side deduplication, a local ledger alone cannot guarantee both no duplicates and no lost sends.
