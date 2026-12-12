---
title: JavaScript retry function review
lang: en
template: doc
---
This function retries once, but only when the first call returns a promise that rejects. It retries every rejection, even when rerunning the job is unsafe.

## A Where the retry applies

```flow LR
(First call) -> {First result?}
{First result?} -> Synchronous error: throws before catch
{First result?} -> Return value: promise fulfills
{First result?} -> (Second call): promise rejects
(Second call) -> Final outcome: no further retry
```

## B Problems to fix

| Problem | Consequence |
|---|---|
| Assumes a callable `.catch()` | A plain return value or a thenable with only `.then()` fails instead of becoming a fulfilled promise. |
| Handles synchronous throws inconsistently | A throw from the first call escapes synchronously. A throw from the second call rejects the returned promise. |
| Ignores the rejection reason | It retries permanent failures and cancellation as readily as transient failures. |
| Can repeat side effects | A job might charge a card before its response times out. Retrying without an idempotency key can charge it again. |
| Retries without a delay | That can worsen rate limits or overload. |
| Drops the first failure | If both attempts fail, callers receive only the second error and lose the first failure's context. |

## C What to change

Use an `async` wrapper with `try { return await job(); }` to handle synchronous throws and rejections through the same path. Keep the one-retry limit if that is the intended policy. Retry only transient errors, and only when repeating the job is safe. Honor cancellation and any server-specified retry delay. If both attempts fail, preserve both errors for diagnosis.
