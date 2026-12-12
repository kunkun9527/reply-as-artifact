---
title: Review of retry(job)
file: v3-a3-retry
cols: 2
---
This retries once if the first call returns a rejected promise. It does not retry a synchronous throw from the first call.

## A What breaks? {span=2}

```js title="Submitted function"
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: The first job() runs before the catch handler is attached. If it throws, retry() throws synchronously.
1 question: Must job return a promise? A plain value or a thenable without a callable .catch fails on the first attempt.
1 question: Is it safe to run the job twice? A job can change external state and then reject, causing the retry to repeat the change.
```

## B When does another attempt make sense?

- **Every rejection triggers a retry.** Permanent errors and cancellation rejections get the same treatment as transient failures.
- **There's no backoff.** During an outage, many callers can retry together and make the load worse.
- **The first error is discarded.** If the second attempt also fails, the caller sees only the second failure. A synchronous throw on the second attempt becomes a rejected promise because it happens inside the handler.

## C What should change?

Use an `async` wrapper with a `try` and `return await job()` so the first attempt handles both synchronous throws and rejected promises. Retry only errors you've classified as transient, and only when the operation is safe to repeat. Keep both errors if both attempts fail.
