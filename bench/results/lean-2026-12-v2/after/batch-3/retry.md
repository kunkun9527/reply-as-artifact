---
title: Review of retry(job)
template: doc
lang: en
---

This wrapper makes at most two attempts for a promise-returning job. It retries every rejection, misses a synchronous throw from the first call, and exposes only the second error if both attempts reject.

## A What the code does

```js
function retry(job) {
  return job().catch(() => job());
}
```
```review
2 blocking: The first job() runs before the rejection handler is attached.
2 question: Is the job safe to run twice after a partial success?
```

A fulfilled first promise returns its value without rerunning the job. A rejected first promise triggers one more call. The second call runs inside the promise handler, so a synchronous throw there becomes a rejection. No third attempt runs.

## B Problems and their consequences

| Problem | Consequence |
|---|---|
| First call can throw synchronously | The exception escapes to the caller instead of triggering a retry. |
| First result must have a callable `.catch()` | A plain value or a thenable with only `.then()` fails at the wrapper boundary. This matters if the contract permits those results. |
| Every rejection is retried | Permanent failures and cancellation can trigger work that should stop. |
| Retrying can repeat side effects | If a write succeeded but its acknowledgment failed, the next attempt can duplicate the write. |
| The retry has no delay | The next attempt can hit the same transient failure or add load to an already busy service. |
| The first rejection reason is discarded | If the retry also fails, the caller sees the second failure without the first attempt's context. |
| A pending attempt blocks progress | There's no attempt timeout or cancellation mechanism in the wrapper. A promise that never settles prevents the wrapper from settling. |

## C What I would change

Use an `async` wrapper with `await job()` inside `try` on each attempt. That handles synchronous throws and returned rejections consistently. Decide which failures are safe to retry before starting another attempt. For writes, require idempotency or use a deduplication key.

Keep the two-attempt limit if it is intentional and name it in the API contract. For remote calls, consider a short backoff and an overall deadline. Pass a cancellation signal to jobs that support it: a timeout on the wrapper alone does not stop a running job. Preserve both causes when retries are exhausted.
