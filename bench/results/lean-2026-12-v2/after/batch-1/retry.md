---
title: Problems with retry(job)
cols: 3
---
This retries a rejected call once, immediately. It misses synchronous failures and can repeat side effects.

## A What the line assumes {span=3}
```js title="Submitted function"
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: The first job() runs before .catch can handle anything. If it throws, retry() throws synchronously. If it returns a plain value or a thenable without .catch, the call to .catch fails.
```

## B What it retries
- **All first-attempt rejections**, even permanent failures or cancellation.
- **Immediately**, with no delay or backoff. The second call is the last attempt; a rejection or throw there rejects the returned promise.
- **The whole job.** If the first call made a change before failing, the second can duplicate it. For example, a timed-out write may already have succeeded.

## C What the caller can see
- If the retry succeeds, the caller gets its result with no indication that the first attempt failed.
- If both attempts fail, only the second error reaches the caller. The first error isn't preserved for diagnosis.

## D What to change
Normalize synchronous throws and promise rejections with `await job()` inside `try/catch`. Retry only transient failures when repeating the operation is safe. Add backoff where load matters, and preserve or log the first error for diagnosis.
