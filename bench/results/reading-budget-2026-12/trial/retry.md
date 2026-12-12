---
title: Is retry(job) safe?
lang: en
---
Only if repeating the job is safe. A payment can succeed on the server even when the client loses the response. Running the job again could charge the customer twice.

## What the function actually catches

```js title="Submitted snippet"
function retry(job) { return job().catch(() => job()); }
```
```review
1 question: Must job always return a Promise? A synchronous throw escapes before .catch is attached. A plain return value like 42 triggers a TypeError instead of returning the result.
```

For a native Promise, success passes through. A rejection triggers exactly one more attempt. The caller gets the second result or failure, including a synchronous throw from inside the handler.

## What can go wrong in production?

| Problem | Consequence |
|---|---|
| Every rejection qualifies | Invalid input gets submitted again. Even cancellation can restart work the caller meant to stop. |
| No delay | Many clients hitting a busy service can immediately repeat the same burst, ignoring any requested wait. |
| No deadline | If the first Promise never settles, the second attempt never starts. |
| First error discarded | If both attempts fail for different reasons, the caller sees only the last one. |

## A safer one-retry sketch

```js title="Retry policy · sketch"
async function retryOnce(job, shouldRetry, wait) {
  try {
    return await job();
  } catch (first) {
    if (!shouldRetry(first)) throw first;
    await wait(first);
    try {
      return await job();
    } catch (last) {
      throw new AggregateError([first, last], "Both attempts failed");
    }
  }
}
```

Use this only for idempotent jobs or writes protected by the same idempotency key across attempts. Have `shouldRetry` allow known transient failures only. Make `wait` honor server guidance or use a randomized delay. Give both callbacks and the job access to a shared cancellation signal and deadline.
