```api
POST /notifications
headers
  Idempotency-Key string required
request Notification
  recipient string required
  body string required
response 202 Delivery
  job_id string required
  status string required
response 409 Conflict
  message string required
```
