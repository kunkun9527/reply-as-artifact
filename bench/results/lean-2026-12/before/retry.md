---
title: JavaScript retry review
cols: 2
---
This helper makes at most two attempts. It retries any rejection from the first promise but misses a synchronous throw from the first call.

## A What the code does

```js title="Function under review"
function retry(job) {
  return job().catch(() => job());
}
```
```review
2 blocking: The first call runs before the rejection handler is attached.
2 question: The retry ignores the first error.
```

```flow
(First call) -> (Throws to caller): synchronous throw
(First call) -> {First promise}: returns a promise
{First promise} -> (Returns first value): fulfills
{First promise} -> (Second call): rejects
(Second call) -> (Settles outer promise): value, rejection, or throw
```

## B Problems to fix

| Problem | Why it matters |
| --- | --- |
| Inconsistent return contract | A synchronous throw on the first call escapes. A throw on the second call rejects the returned promise. |
| Assumes a callable `.catch` | Plain values and thenables without `.catch` can fail on the first call. The second call can return either. |
| Retries all rejections | Permanent errors and cancellations trigger another call. |
| Can repeat side effects | A payment can succeed before its response fails. Retrying can charge twice without an idempotency key. |
| Drops the first error | If both attempts fail, the caller gets only the second failure. |
| No delay or cancellation policy | The retry starts as soon as the handler runs. A pending promise can keep the helper pending indefinitely. |

## C What to change

```callout info Make the retry policy explicit
Use an async wrapper with `try` and `await job()` to handle throws and rejections on the same path. Retry only transient failures on operations that are safe to repeat.
```

Keep one retry if that fits the contract. Add backoff, a deadline, or an abort signal where the operation needs them. Keep both errors when the retry fails.
