---
title: What this retry function misses
cols: 2
---
It retries once, immediately, and only if the first call returns a rejected promise. A throw from the first call escapes without a retry.

## A Which failures does it catch? {span=2}

```js title="Snippet under review"
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: The first job() runs before the rejection handler is attached.
```

| First attempt | What happens |
|---|---|
| Returns a fulfilled promise | The wrapper resolves to its value. |
| Returns a rejected promise | The handler calls `job()` once more. |
| Throws synchronously | The wrapper throws synchronously. No retry. |
| Returns an ordinary value with no callable `.catch` | The wrapper throws a `TypeError`. No retry. |
| Never settles | The wrapper stays pending. No timeout or retry. |

## B When can the retry do harm?

- **Retries permanent errors.** A rejection caused by invalid input or denied access still triggers another call.
- **Can repeat side effects.** A server might commit a write before the client loses the response. Retrying can submit the write twice unless the operation is safe to repeat or uses an idempotency key.
- **Retries without delay.** With many callers, immediate retries can pile onto an overloaded service.

## C What does the caller learn?

- **The second failure replaces the first.** If the second call throws or rejects, the returned promise rejects with that new reason. The wrapper doesn't preserve the first reason.
- **A successful retry looks like first-attempt success.** That's fine for the return value, but the wrapper offers no way to record recovered failures.
