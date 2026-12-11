---
title: Review of retry(job)
file: v2-a2-retry
---
The function retries once after a promise rejection. It misses a synchronous throw on the first call and retries even when repeating the job is unsafe.

## A Where the first call breaks
```js
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: If the first call throws synchronously, the handler is never attached.
1 question: Must the job return a promise with a callable .catch?
```

A plain return value or a thenable without `.catch()` also fails on the first call. By contrast, the handler adopts the second call's return value and converts a synchronous throw there into a rejection.

## B What the retry policy misses

| Problem | Consequence |
| --- | --- |
| Retries every rejection | Invalid input or cancellation can trigger another attempt. |
| Retries without checking safety | A job that charged a card before losing its response could charge it again. |
| Retries immediately | A transient overload may still be in progress. |
| Drops the first error | If both attempts fail, the caller gets only the second failure. |
| Has no timeout | A pending first attempt never reaches the retry handler. |

## C What to change

Normalize both attempts through the same promise boundary. Keep one retry if that's the contract. For remote jobs, retry only transient failures when repetition is safe, respect cancellation, and retain both errors if both attempts fail.
