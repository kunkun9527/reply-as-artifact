---
title: Review of retry(job)
lang: en
cols: 2
---
This retries one rejected promise, not every failed call. The biggest risk is running a side effect twice.

## A What the wrapper does {span=2}

```js
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: The first job() runs before .catch is attached. A synchronous throw escapes instead of being retried. A plain return value without a callable .catch fails here too.
1 blocking: Every rejection triggers an immediate repeat, including permanent errors. A rejection does not prove the first attempt had no side effects.
1 nit: The rejection handler drops the first error. If the retry fails, callers see only the second failure.
```

## B Where it stops

| Outcome | What the caller gets |
|---|---|
| First promise fulfills | Its value; no retry |
| Retry fulfills | Its value |
| Retry rejects or throws | A rejected promise; no third attempt |
| First promise never settles | A pending promise; no timeout or cancellation here |

## C What I'd change

- If synchronous jobs are supported, normalize the first call and the retry to promises so both attempts handle throws the same way.
- Retry only failures known to be transient, and only when repeating the operation is safe. For a write, use an idempotency key if the service supports one.
- Keep the first error for diagnosis. Add delay or a deadline if the operation needs rate-limit handling or bounded wait time.
