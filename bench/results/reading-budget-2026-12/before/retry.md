---
title: Is retry(job) safe?
eyebrow: JavaScript · Code review
cols: 2
---
Only use this helper when repeating the job is safe. A server can process a payment even if the client never receives the response.

## What the function does {span=2}
```js title="Supplied snippet · reformatted"
function retry(job) {
  return job()
    .catch(() => job());
}
```
```review
2 blocking: If the first call throws, execution never reaches .catch(). The caller gets a synchronous exception instead of a rejected promise.
3 blocking: Every rejection triggers another call, even cancellation and permanent errors such as invalid input.
3 question: Can the service handle an immediate retry? This code ignores any delay requested by the server.
3 nit: The handler discards the first error. If both attempts fail, the caller sees only the second failure.
```

## What to test
Assume standard JavaScript promises.

| Job behavior | Calls | Caller observes |
|---|---:|---|
| Resolves to 0 | 1 | Fulfillment with 0 |
| Returns 0 directly | 1 | Synchronous TypeError |
| Rejects, then returns 0 | 2 | Fulfillment with 0 |
| Rejects, then throws | 2 | Rejection with the thrown error |
| Stays pending | 1 | A promise that never settles |

## What to change
1. Confirm that repeating the operation cannot duplicate its effect. For writes, reuse one idempotency key if the server supports it.
2. Use an async function with `try { return await job(); }` and a catch block.
3. Retry once only for known transient failures. Respect cancellation and the service's retry delay.
4. If both attempts fail, preserve both errors in an `AggregateError`.
