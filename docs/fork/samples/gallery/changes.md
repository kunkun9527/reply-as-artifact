```flow LR
- Worker -> Provider: Send without key
+ Worker -> Keyed send: Use job ID
+ Keyed send -> Provider: Send with key
+ Provider -> Receipt ledger: Return receipt
~ Worker
```
