---
template: explorer
title: Order processing explorer
subtitle: From store submission to inventory reservation
---
A duplicate delivery can trigger another processing attempt, but it must not reserve inventory twice or roll back an order's status.

## A Overview

```flow
Store -> Intake service: Submit order
Intake service -> Order record: Write
Intake service -> Work queue: Publish work
Work queue -> Worker: Deliver work
Worker -> Inventory: Reserve stock
Worker -> Order record: Update status
Worker -> Dead-letter queue: Route exhausted failures
```

```steps
Store: Sends the order to the intake service.
Intake service: Creates the order record before publishing work that refers to it.
Order record: Holds the order and its current status.
Work queue: Decouples order intake from processing.
Worker: Open this level to see retries and duplicate handling.
Inventory: Holds stock for the order.
Dead-letter queue: Keeps exhausted failures available for inspection.
```

### Work queue

If the worker commits its changes but crashes before acknowledging the message, the queue can deliver the same work again.

## B Worker

```flow
Receive work -> Check operation
Check operation -> Acknowledge: Already complete
Check operation -> Reserve inventory: Not complete
Reserve inventory -> Update order status: Reservation confirmed
Update order status -> Acknowledge: Outcome durable
Reserve inventory --> Handle failure
Update order status --> Handle failure
Handle failure -> Retry: Attempts remain
Handle failure -> Dead-letter queue: Retry limit reached
```

```steps
Receive work: Read the stable operation key from the message.
Check operation: Look up the durable outcome for that key.
Reserve inventory: Reuse the same key so concurrent attempts cannot create separate reservations.
Update order status: Record the successful outcome without moving the order backward.
Acknowledge: Tell the queue that no further delivery is needed.
Handle failure: Distinguish a failed attempt from a completed operation that lacked an acknowledgement.
Retry: Try the unfinished work again under the same operation key.
Dead-letter queue: Keep the failed message and error context for investigation.
```

### Check operation

A repeat delivery can add an attempt or log entry. If the operation already finished, acknowledge it without reserving more stock or changing order status.

### Reserve inventory

Use a durable reservation keyed by the order and operation, not by the delivery attempt. If the first attempt reserved stock but failed to record the order status, reuse that reservation and finish the status update.

### Update order status

Apply the transition only from an allowed prior state. For example, a late duplicate must not set an already shipped order back to reserved.
