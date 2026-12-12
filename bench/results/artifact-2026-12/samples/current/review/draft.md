---
title: Retry: two attempts, one safety condition
eyebrow: JavaScript code review
layout: review
---

An intentional two-attempt policy is reasonable for transient failures when repeating the operation is safe. Do not apply this wrapper to arbitrary jobs.

## Findings on line 1

```js start=1
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: If the first job() throws synchronously, .catch is never attached. retry throws to its caller instead of returning a rejected promise or trying again.
1 blocking: A rejection does not roll back side effects. If the first attempt charges a card and then loses the reply, the second call can charge it again.
1 nice: If the second attempt rejects, the returned promise rejects with the second error. A synchronous throw inside the catch callback also becomes a rejection. There is no third attempt.
```

## Practical change

Make the wrapper `async` so it treats sync throws and promise rejections consistently. Use this version only for jobs known to be safe to repeat, such as a write protected by the same idempotency key on both attempts.

```js title="Proposed change"
async function retry(job) {
  try {
    return await job();
  } catch {
    return job();
  }
}
```

## Two target tests

1. **First call throws, second succeeds.** Use a stub that throws before returning on call one and resolves to a sentinel on call two. Assert that `await retry(job)` returns the sentinel and that the stub ran exactly twice.
2. **Both calls reject after a write.** In a fake service, send the same idempotency key on both calls. Commit before rejecting and use distinct errors. Assert two calls, one committed write and rejection with the second error.
