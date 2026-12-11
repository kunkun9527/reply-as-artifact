---
title: Review of retry(job)
template: sheet
cols: 3
lang: en
---

This is a one-time fallback for a rejected promise, not a general retry helper.

## A The first call can escape

```js title="Submitted snippet" start=1
function retry(job) { return job().catch(() => job()); }
```
```review
1 blocking: A synchronous throw from the first job() escapes before .catch() is attached.
1 blocking: The first result must have a callable .catch(). Plain values and thenables without .catch() fail instead of being normalized.
```

## B The second call is final

- The original rejection reason is discarded. If both attempts fail, only the second error reaches the caller.
- With a native promise, a synchronous throw on the second call becomes a rejection. A plain return value becomes a fulfillment. Neither gets the same treatment on the first call.

## C Every rejection triggers a repeat

- Permanent errors and cancellation get retried too. The second call starts without delay or backoff.
- If the first call performed a side effect before rejecting, the repeat can duplicate it. A write needs a verified idempotency contract or another way to prevent duplicates.

Normalize both calls through the same promise boundary. Keep the first error for diagnostics and retry only failures that are safe to repeat.
