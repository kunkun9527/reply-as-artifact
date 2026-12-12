```flow LR
(Queued job) -> {Receipt recorded?}
{Receipt recorded?} -> (Acknowledge): Yes
{Receipt recorded?} -> *Send with stable key: No
*Send with stable key -> [(Receipt ledger)]: Save receipt
[(Receipt ledger)] -> (Acknowledge)
```
