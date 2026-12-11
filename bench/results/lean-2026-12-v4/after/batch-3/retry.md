---
title: Review of retry(job)
file: v4-a3-retry
cols: 2
---
This function makes at most two attempts. It retries a rejected promise from the first call, but a synchronous throw from that call escapes without a retry.

## A What can break? {span=2}

```js title="Submitted snippet"
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: The first job() runs before .catch is attached. If it throws, retry throws synchronously instead of returning a rejected promise.
1 blocking: A plain return value or a thenable without a callable .catch breaks the first attempt. A plain value from the second attempt, however, fulfills the returned promise.
1 question: The handler discards the first rejection reason. If the second attempt fails, the caller sees only that attempt's error.
```

## B When should it stop?

| What the code does | Why it matters |
|---|---|
| Retries every rejection | Permanent errors and cancellation can trigger work that should stop. |
| Starts the second attempt as soon as the rejection handler runs | There's no delay or backoff to give an overloaded dependency time to recover. |
| Runs the whole job again | If the first call performed a side effect before failing, the second can duplicate it. |
| Waits indefinitely for either attempt to settle | A job that never settles never triggers a retry or returns a result. |

## C What would I change first?

Make the wrapper `async` and run the first attempt as `await job()` inside `try/catch`. This gives callers one promise-based contract for thrown errors, rejections and plain values. Keep the two-attempt cap unless callers need a different limit. Before retrying a write, confirm it's safe to repeat or use an idempotency key.
