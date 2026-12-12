---
template: sheet
cols: 2
title: JavaScript retry review
---
One retry can be a deliberate policy. Retrying every rejection is unsafe when the first attempt may already have changed something.

## A Code under review
```js title="Original JavaScript" start=1 hl=1
function retry(job) { return job().catch(() => job()); }
```

## B Findings on line 1
- **First `job()`:** A synchronous throw escapes to the caller before `.catch()` is attached. The function neither returns a rejected promise nor retries.
- **`.catch(() => job())`:** Any first-attempt rejection triggers a second call. A write may have succeeded before its acknowledgment failed, so the retry can duplicate the write.
- **Second `job()`:** If it rejects, the returned promise rejects with that second error. A synchronous throw here also becomes a rejection because it occurs inside the promise handler. There is no third attempt.

## C Recommended change
Make the two-attempt policy explicit. Require a job that is safe to repeat, such as a write that reuses a server-enforced idempotency key. Retry only errors the caller classifies as transient.

```js title="Explicit retry policy · sketch"
async function retry(job, isRetryable) {
  try {
    return await job();
  } catch (error) {
    if (!isRetryable(error)) throw error;
  }
  return job();
}
```

## D Target tests
1. Make the first call throw a non-retryable error synchronously. Assert that the returned promise rejects with that same error and the job runs once.
2. Simulate a write that commits, then loses its acknowledgment. Make the retry use the same idempotency key and reject with a different error. Assert two calls, one committed write, and rejection with the second error.
