```js title="queue-worker.js" start=14
export async function run(job) {
  return job.send().catch(() => job.send());
}
```
```review
15 blocking: Reuse the original delivery ID on every attempt.
15 question: Which errors are safe to retry?
```
