```js title="retry-delay.js" start=12 hl=13
export function retryDelay(attempt) {
  return Math.min(100 * 2 ** attempt, 2_000);
}
```
