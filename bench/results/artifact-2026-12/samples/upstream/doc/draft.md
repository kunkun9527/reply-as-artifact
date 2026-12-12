---
template: doc
outline: left
title: Retry the request, not the charge
subtitle: A $42 payment through a lost response and an expired key
---

Retry an unchanged payment with the same idempotency key while the provider still honors it. After expiry, check the original payment's outcome before sending another charge.

## A Reserve the key before charging

The client creates one key for one payment attempt. For order 183, it sends `Idempotency-Key: pay-183-1` with an amount of 4,200 cents in USD.

The server atomically reserves the key within the merchant account and payment operation. It stores the order reference, a fingerprint of the payment details, and the attempt state before calling the processor. It also stores the processor key and reuses it for that attempt.

- **Same key, same details, finished:** Return the stored outcome.
- **Same key, same details, in progress:** Return a pending status or wait for the first request. Do not start a second charge.
- **Same key, different details:** Reject the request without charging.

## B Recover from a lost response

A timeout tells the client that it did not get an answer. It does not tell the client whether money moved.

```sequence num
Client -> Merchant: Pay $42 with pay-183-1
Merchant -> Processor: Charge $42 with the stored processor key
Processor --> Merchant: Success, charge ch_42
note Merchant, Client: Merchant saves the result, but the response is lost
Client -> Merchant: Retry with pay-183-1 and the same details
Merchant --> Client: Return ch_42; no second charge
```

If the processor's reply never reaches the merchant, keep the attempt unresolved. Look up the original payment or, if the provider's rules permit, retry with the same processor key while it is valid. A local record alone cannot prevent a duplicate if the processor charges before that record gets updated.

## C Decide what to do after expiry

An expired key can be treated as new by the system that used to remember it. Check the provider's retention rules separately from your own server's retention rules.

Look up the original payment using its processor ID or your durable order reference. Check the processor status or reconcile against verified payment events. A missing search result alone does not prove that no charge occurred.

| Original outcome | Next action |
| --- | --- |
| Succeeded | Mark order 183 paid and return the existing charge. |
| Definitively failed with no charge | If payment is still wanted, start a new attempt with a new key. |
| Pending, unknown, or not reliably traceable | Hold the retry. Reconcile the attempt or escalate for review. |

## D Final checklist

- Persist the order reference, attempt key, request fingerprint, processor key, and outcome.
- Claim each key atomically so concurrent requests cannot both start a charge.
- Keep payment records beyond the retry window so expired keys can still be investigated.
- Test both lost-response points: processor to merchant and merchant to client.
