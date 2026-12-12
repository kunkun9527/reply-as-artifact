---
title: Retry a payment without charging twice
subtitle: What to do when a payment response goes missing
template: doc
outline: left
---
Retry the same intended payment with the same idempotency key and unchanged payment details while the API still honors the key. Once that protection expires, verify the original outcome before sending another charge.

## A Reserve the key before charging

Save a unique key for each intended payment before the first call. Keep it with the order or payment attempt so a timeout, crash, or restart does not generate a replacement key.

On receipt, the server atomically reserves the key in the authenticated account and operation's scope. It records a fingerprint of the payment details so a repeat with a changed amount, currency, or payment method is rejected. If the first request is still running, return an in-progress result rather than starting a second charge.

If a separate processor moves the money, send a stable processor idempotency key too. A server can crash after the processor charges the customer but before the server records success. In that gap, recover by querying the processor or safely replaying within its own idempotency window, not by assuming the charge failed.

## B When the response is lost

```sequence num
Client -> Payments API: Charge 42 USD with key order-731-pay-1
Payments API -> Processor: Submit charge with a stable processor key
Processor --> Payments API: Charged 42 USD, payment pay_731
note Client, Payments API: API saves success, but the response never reaches the client
Client -> Payments API: Retry 42 USD with key order-731-pay-1
Payments API --> Client: Return existing success, payment pay_731
```

A timeout is an unknown outcome, not a decline. If the API says the payment is still processing, check its status or back off as the API directs. Do not switch keys to get past a pending result.

## C After the key expires

Check the API's documented retention window. Once the record may be gone, even the old key can be treated as new.

- **Confirmed charged:** Record the existing payment and stop.
- **Confirmed not charged, with no attempt still pending:** If the charge is still wanted, start a new attempt with a fresh key.
- **Still pending or unknown:** Do not submit another charge. Reconcile using a durable payment ID, merchant reference, or processor records. A missing result in a delayed or incomplete lookup is not proof that no charge happened.

## D Final checklist

- [ ] Persist the payment reference, key, and original details before sending.
- [ ] Deduplicate concurrent requests and reject key reuse with different details.
- [ ] Make recovery safe across the processor call, not just at the API entry point.
- [ ] Keep a durable way to look up the payment after the key expires.
