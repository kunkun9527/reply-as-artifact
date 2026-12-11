---
title: "Code review: retry(job)"
lang: en
---
This retries a rejected promise once. It does not retry a synchronous throw from the first call, and it retries every rejection without checking whether a second attempt is safe.

## A Control flow {span=2}

```js title="Snippet from the question"
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: The first job() runs before .catch is attached. A synchronous throw escapes directly.
1 question: What should callers learn when both attempts fail? The returned promise reports the second failure, not the first.
```

| What happens on the first call | Observable result |
|---|---|
| Returns a fulfilled promise | Returns a promise for that value. Calls the job once. |
| Returns a rejected promise | Calls the job again. A synchronous throw on this second call rejects the returned promise. |
| Returns a plain value or a thenable without a callable `.catch` | Throws synchronously instead of accepting the value. This is only a defect if the contract allows such returns. |

## B Retry policy

| Problem | Why it matters |
|---|---|
| No error filter | Permanent failures, such as invalid input, and cancellation trigger another call. |
| No pause | Retries as soon as the rejection handler runs. This can add load if the failure is due to overload. |
| No protection against duplicate effects | A write can succeed before its response is lost. Retrying it can write twice unless the job is safe to repeat. |

One extra attempt is a valid limit. The problem is that the policy is implicit, not that the function stops after two attempts.

## C Recommendation {span=3}

:::callout warn Retry only work that is safe to repeat
Define the contract first: what the job can return, which errors qualify for retry, and what the caller sees after two failures.
:::

Use an `async` wrapper with `try { return await job(); } catch (error) { … }` to handle first-call throws and rejections consistently. Rethrow errors that do not qualify. For remote calls, honor any server retry delay, or use a short delay with jitter when appropriate. If both attempts fail, preserve the first error when it helps diagnose the failure.

Verify call counts and outcomes for success, a synchronous throw, a retryable rejection, a permanent rejection, cancellation, and two failed attempts.
