---
title: Review of retry(job)
template: sheet
cols: 2
---
This wrapper makes at most two attempts, but it only retries a rejection from the first call's promise. It is safe to use only when a second execution is acceptable.

## A Return and error behavior {span=2}
```js start=1
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: If the first job() throws synchronously, the throw escapes before .catch is attached. No promise is returned and no retry runs.
1 blocking: A synchronous return value or a thenable without a callable .catch causes a synchronous TypeError, even if the job succeeded.
1 question: If both attempts fail, the caller sees only the second failure. The handler ignores the first error.
```

## B Retry policy
- **Repeats side effects.** A charge might succeed even if its response is lost. Retrying can charge twice unless the operation is idempotent or uses an idempotency key.
- **Retries every rejection immediately.** Permanent errors and cancellation are retried too. There is no delay or backoff.
- **Can't recover from a hung attempt.** A promise that never settles never reaches the rejection handler. There is no timeout or cancellation mechanism in the wrapper.

## C Recommended change
Use an `async` function and put `await job()` inside `try` to handle synchronous throws, plain values, and thenables consistently. Keep the two-attempt limit unless callers need a different policy. Retry only eligible failures on safe-to-repeat jobs, and preserve both errors if the retry fails.
