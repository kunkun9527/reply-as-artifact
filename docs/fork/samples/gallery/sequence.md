```sequence num
== Accepted delivery ==
Queue -> Worker: Job 42
Worker -> Ledger: Lookup job 42
Ledger --> Worker: No receipt
Worker -> Provider: Send with key 42
Provider --> Worker: Receipt P91
Worker -> Ledger: Record receipt P91
Worker --> Queue: Acknowledge job 42
```
