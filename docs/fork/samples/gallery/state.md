```state LR
[*] -> Queued
Queued -> In flight: Worker claims
In flight -> Delivered: Receipt saved
In flight -> Deferred: Rate limited
Deferred -> Queued: Timer fires
Delivered -> [*]: Queue ack
```
