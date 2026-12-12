---
title: What retry(job) misses
lang: en
---
This helper makes at most two attempts. Its biggest risk is repeating a job that already succeeded but lost its response.

## Which failures trigger a retry?

```js
function retry(job) { return job().catch(() => job()); }
```

| First attempt | What happens | Why it matters |
|---|---|---|
| Throws before returning | The error escapes synchronously. | Even `retry(job).catch(handle)` misses it. |
| Returns a plain value | Calling `.catch` throws a TypeError. | A successful synchronous job looks like a failure. |
| Rejects a promise | The handler calls `job()` again immediately. | Invalid input and cancellation get the same treatment as a transient outage. The next call may hit a still-overloaded service. |
| Never settles | The wrapper stays pending. | A hung job needs its own deadline and cancellation support. |

## What the second attempt hides

The empty parameter list in `() => job()` discards the first error. If the retry also fails, the caller sees only the second failure. A connection reset followed by a rate limit looks like a rate limit alone.

## A safer one-retry pattern

Only use this for repeatable work. For writes such as charging a card, reuse one idempotency key across both attempts and verify the service honors it.

```js title="One retry with an explicit policy · sketch"
async function retry(job, shouldRetry, wait) {
  try {
    return await job();
  } catch (first) {
    if (!shouldRetry(first)) throw first;
    await wait(first);
    try {
      return await job();
    } catch (second) {
      throw new AggregateError([first, second], "Both attempts failed");
    }
  }
}
```

Keep both `await`s inside their respective `try` blocks so rejected promises reach the local handlers. Have `shouldRetry` allow only known transient failures. Let `wait` honor the server’s retry delay when available.

**Check:** Make the first call throw synchronously and the second resolve to 42. With retries allowed and a no-op wait, expect exactly two calls and a resolved value of 42.
