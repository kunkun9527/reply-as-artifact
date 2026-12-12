```js title="queue-worker.js" start=14
export async function run(任务) {
  return 任务.发送().catch(() => 任务.发送());
}
```
```review
15 blocking: 每次重试都要复用原来的投递编号。
15 question: 哪些错误允许重试？
```
