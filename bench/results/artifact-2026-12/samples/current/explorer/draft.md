---
title: From order to inventory reservation
eyebrow: Architecture explorer
template: explorer
lang: en
---
Select any node to see its role. Select **Worker** and choose **Open** for the delivery path. Choose **Overview** to return.

## A Overview

```flow LR
Store -> Intake: submit order
Intake -> Order records: write order
Intake -> Work queue: publish job
Work queue -> Worker: deliver job
Worker -> Inventory: reserve stock
Worker -> Order records: update status
Worker -> Dead-letter queue: retries exhausted
```

```steps
Store: Sends the order with its order ID.
Intake: Saves the order before publishing work.
Order records: Store the order and its processing status.
Work queue: Holds work until a worker can take it.
Worker: Reserves stock and records the outcome.
Inventory: Tracks stock committed to orders.
Dead-letter queue: Holds jobs that failed repeatedly.
```

### Intake

If intake crashes after saving the order but before publishing, the order could sit unprocessed. One way to close that gap is to save the order and a pending publish entry in the same transaction. A relay can then publish that entry even after intake restarts.

### Dead-letter queue

Keep the job ID and last error so an operator can investigate. If the job is replayed after a fix, keep its original ID so previous work is still recognized.

## B Worker

```flow LR
Receive job -> {Already complete?}
{Already complete?} -> Acknowledge: yes
{Already complete?} -> Reserve stock: no
Reserve stock -> Save status: success
Save status -> Acknowledge: committed
Reserve stock -> Handle failure: error
Save status -> Handle failure: error
Handle failure -> Work queue: retry allowed
Handle failure -> Dead-letter queue: retries exhausted
```

```steps
Receive job: Read the stable job ID from the message.
Already complete?: Check whether this job finished on an earlier delivery.
Reserve stock: Use the job ID to make the reservation safe to repeat.
Save status: Record the outcome without moving the order backward.
Acknowledge: Tell the queue it can remove this delivery.
Handle failure: Retry or dead-letter the job according to the retry limit.
Work queue: Make the job available for another attempt.
Dead-letter queue: Keep the failed job for investigation.
```

### Already complete?

**A duplicate is another delivery, not another order.** It may add a delivery attempt or a log entry. It must not reserve stock twice, create a second order record, or undo a status the order has already reached.

### Reserve stock

A completion check alone is not enough: two workers can both see an unfinished job. Enforce uniqueness where the reservation is written, using the job ID as the key. If a worker crashes after reserving stock but before saving status, the next attempt reuses that reservation and finishes the status update.

### Save status

Guard the update so it only moves the order from an allowed prior state. Record job completion durably before acknowledging. If the acknowledgement is lost, the queue may deliver the job again, but the worker can acknowledge it without repeating the work.
