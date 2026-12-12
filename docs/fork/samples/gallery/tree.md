```tree list
Notification service
  Worker | Claims jobs and saves receipts
    Delivery | Sends with a stable key
    Retry | Backs off after a rate limit
  Ledger | Stores one receipt per job
  Runbook | Defines rollout and rollback gates
```
