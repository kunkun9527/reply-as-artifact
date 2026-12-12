```flow LR
Claim -> Look up receipt
Look up receipt -> Send
Send -> Record receipt
Record receipt -> Acknowledge
```
```steps
Claim: Take a job from the queue with a visibility timeout.
Look up receipt: Skip the send if the ledger already has a receipt.
Send: Use the job ID as the provider's idempotency key.
Record receipt: Save proof before acknowledging the job.
Acknowledge: Remove the job from the queue only after the save.
```
