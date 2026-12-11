---
title: Review of retry(job)
lang: en
---
This retries once after a rejected promise. It misses synchronous failures and can repeat work that already took effect.

## A Error handling depends on the attempt
```js title="Supplied function"
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: If the first call throws synchronously, retry throws before .catch is attached. No second call runs.
1 blocking: If the first call returns a plain value or a thenable without .catch, retry throws instead of accepting it. This matters if the API accepts those return types.
1 nit: The handler ignores the first rejection. If the second call fails, the returned promise exposes only that second error.
```

A synchronous throw on the second call becomes a promise rejection because it occurs inside the handler. There is no third attempt.

## B The retry ignores why the job failed
- **Permanent failures and cancellation:** A validation error or abort still triggers another call.
- **Duplicate effects:** The first call may have written data before rejecting. Running it again can duplicate that write unless the operation is idempotent or deduplicated.
- **No delay:** The second attempt runs as soon as the rejection handler runs. It cannot honor a server's retry delay or wait out a brief outage.

## C Recommended change
Use an async wrapper and `await job()` inside `try/catch` for a consistent promise contract. Retry only failures you classify as transient, and only when repeating the operation is safe. Add a delay or retain the first error if the caller needs those guarantees.
