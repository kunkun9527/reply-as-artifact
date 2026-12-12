---
title: Trial rollout
eyebrow: Fictional rollout · decision board
template: sheet
cols: 2
lang: en
---
## Decision {span=2}
```callout warn Hold expansion
Keep the trial at **5% of users**. Duplicate events breach their guardrail. Passing latency and error checks does not override that breach.
```

## Metrics
| Metric | Observed | Guardrail | Status |
|---|---:|---:|---|
| p95 latency | 165 ms | ≤ 200 ms | ok |
| Error rate | 0.32% | ≤ 0.50% | ok |
| Duplicate events | 2 | 0 allowed | no |

## Handoff
1. **Check.** Fix the cause of the duplicates and rerun all three checks at the current trial size.
2. **Review.** Confirm that no duplicates recur and that latency and errors stay within their guardrails.
3. **Expand.** Increase exposure only after review approves the results. Otherwise, keep the trial at its current size.
