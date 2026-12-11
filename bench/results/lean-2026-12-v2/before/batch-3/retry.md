---
title: Review of retry(job)
file: v2-b3-retry
cols: 2
---
This wrapper retries one rejected promise. It does not handle every way a job can fail, and it can repeat side effects.

## A What runs {span=2}
```js
function retry(job) { return job().catch(() => job()); }
```
```flow LR
[First call] -> [Return its value]: promise fulfills
[First call] -> [Second call]: promise rejects
[First call] -> [Throw to caller]: synchronous throw
[Second call] -> [Settle returned promise]: value or failure
```

## B Where the contract breaks
| Problem | Effect |
|---|---|
| The first call runs before the handler exists | A synchronous throw escapes instead of triggering a retry. A throw during the second call rejects the returned promise. |
| The first result must have a callable `.catch` | A plain value or a thenable with only `.then` does not meet that contract. |
| The handler discards the first error | If the retry fails, callers get the second error without the first. |

## C Why the retry can hurt
| Problem | Effect |
|---|---|
| Every rejection triggers a retry | Permanent errors, such as invalid input, get another attempt. |
| The job may have already changed state | A write can succeed before the response fails. A retry can repeat the write. |
| Retry starts with no delay | Under load, many callers can retry at once. |
| No deadline or cancellation | If an attempt never settles, the wrapper does not move on or return. |

## D What to change
Normalize both calls through an async boundary. Retry only failures that you classify as temporary and only jobs that are safe to repeat. Keep both errors if the second attempt fails. Add backoff with jitter and a deadline where the job needs them. Pass a cancellation signal if the job supports it.
