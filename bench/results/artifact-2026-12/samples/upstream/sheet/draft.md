---
template: sheet
title: Trial rollout
subtitle: Fictional trial · 5% of users
cols: 2
---

## A Decision {span=2}
```callout warn Hold expansion
Keep the trial at its current size. Duplicate events breach the zero-tolerance limit even though latency and error rate pass.
```

## B Trial metrics
```limits
p95 latency | 165 / 200 | ms | Pass
Error rate | 0.32 / 0.50 | % | Pass
Duplicate events | 2 / 0 | events | Fail
```

## C Handoff
1. **Checks:** Fix the duplicate-event issue and rerun all three checks at the current trial size.
2. **Review:** Send the results to the rollout owner for sign-off only if all three guardrails pass.
3. **Expansion:** After sign-off, increase exposure in stages and keep monitoring the same guardrails.
