```class LR
class DeliveryWorker
  +deliver(job: Job): Receipt
interface Provider
  +send(key: string): Receipt
interface Ledger
  +find(jobId: string): Receipt
  +save(receipt: Receipt): void
DeliveryWorker ..> Provider: sends
DeliveryWorker ..> Ledger: records
```
