```er LR
Job
  id UUID PK
  recipient string
  queued_at timestamp
Receipt
  id UUID PK
  job_id UUID FK
  provider_id string UK
  accepted_at timestamp
Job 1--0..1 Receipt: has
```
