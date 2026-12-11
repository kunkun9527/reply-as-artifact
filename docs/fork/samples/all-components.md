---
template: doc
title: Release readiness
eyebrow: Release brief · week 11
subtitle: One sample of each Claude-style component
lang: en
style: off
---

Ship the smaller change first. Keep the wider rollout behind a check.

## Delivery metrics

```stats
14 | PRs merged | +3 vs week 10
6 | Deploys | ±0
*1 | Incidents | Follow-up pending {warn}
99.1% | Test reliability | ↑ 1.2 points
```

- [ ] Add retry test | Devon | Mar 21
- [x] Verify the rollout plan | Mira

The gateway is [[Ready|ok]], but the worker is [[In review|warn]].

| Area | Risk |
|---|---|
| Gateway | risk:low No schema change |
| Worker | risk:med Staged deployment |
| Migration | risk:high Needs manual review |

## Operation notes

### Rollout checklist {fold where="src/release.js:12-18"}

Start in the test environment before enabling the feature.

### Recovery {fold open}

Turn off the feature before clearing the queue.

### Setup {tab}

Use the development profile to test the change.

### Verification {tab}

Compare the metrics before and after the rollout.

## Configuration

```json title="Default"
{"retries": 2}
```

```yaml title="Conservative"
retries: 1
```
{tabs}

## Options

```compare
* A · Stage the rollout | Small change
  One step keeps the first release easy to reverse.
+ Quick rollback
- Requires a second deploy
  :::flow LR
  Test -> Stage -> Release
  :::
B · Release everywhere
+ One deploy
- Wider impact
~ Schedule a quiet period
```

## Review

```js title="retry.js" start=12
export function retry(job) {
  return job().catch(() => job());
}
```
```review
12 nice: Clear function name
13 blocking: Check job safety before retrying
13-14 question: Should the caller choose the retry limit?
```

## Latency by stage

```chart bar unit=ms
        | Median | p95
* Queue | 12     | 28
Build   | 37     | 59
Deploy  | 24     | 39
```

## Release handoff

```sequence
Build -> Gate: Publish the artifact
Gate -> Deploy: Approve the release
Deploy -> Build: Confirm success
```

## Retry change

```diff js title="retry.js"
 const policy = {
-  retries: 1,
+  retries: 2,
   timeoutMs: 5000,
 };
```
