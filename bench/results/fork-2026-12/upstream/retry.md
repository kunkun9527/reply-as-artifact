---
title: JavaScript retry function review
cols: 2
---
This function retries once, but only when the first call returns a promise that rejects. It makes no distinction between errors that are safe to retry and errors that are not.

## A What happens
```flow LR
(First call) -> {First promise settles?}: returns a promise
{First promise settles?} -> (Return first value): fulfills
{First promise settles?} -> Retry once: rejects
Retry once -> (Return second value): succeeds
Retry once -> (Reject with second error): throws or rejects
```

## B Failure handling problems
| Problem | Consequence |
|---|---|
| The first call runs before the rejection handler is attached. | A synchronous throw escapes immediately. The caller gets a throw instead of a rejected promise, and the job is not retried. |
| The first result must have a callable `.catch()`. | A plain value or a thenable with only `.then()` does not work. A plain value from the second call is accepted by the promise handler. |
| The rejection handler ignores the first error. | If both attempts fail, the caller only gets the second error. It may hide what triggered the retry. |

## C Retry policy problems
- **Every rejection triggers a retry.** Permanent failures, programming errors, and cancellations can trigger a second call.
- **A failed result does not mean the first attempt had no effect.** If a payment went through but the response was lost, the retry can charge twice without an idempotency key.
- **The retry starts without a delay.** An immediate retry can hit the same rate limit or overload.
- **There is no timeout.** If the first promise stays pending, the retry never starts. If the second stays pending, the returned promise stays pending too.
