使用任务编号防止同一通知被重复发送。

```api
POST /notifications
headers
  Idempotency-Key string required
request 投递通知
  收件人 string required
  内容 string required
response 202 已受理
  任务编号 string required
  状态 string required
response 409 编号冲突
  错误提示 string required
```
