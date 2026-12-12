失败后逐次加长等待时间，最长两秒。

```js title="retry-delay.js" start=12 hl=13
export function retryDelay(重试次数) {
  return Math.min(100 * 2 ** 重试次数, 2_000);
}
```
