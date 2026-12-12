---
title: Should Checkout v2 go live?
subtitle: A release review for the team deciding whether to expand the pilot
eyebrow: RELEASE REVIEW / 10% PILOT / SYNTHETIC DATA
layout: report
theme: claude
lang: en
---
**Decision: stay at 10%.** More shoppers complete checkout, but refunds took 42 seconds to reach the ledger against a 30-second limit. Do not expand until replay brings the lag back inside the limit.

## Pilot at a glance

```stats
* +1.8 pp | Checkout completion | From 72.4% to 74.2% {ok}
168 ms | Payment latency, p95 | Limit: 180 ms {ok}
42 s | Refund ledger lag, p95 | Limit: 30 s {warn}
```

## Where completion improved

```chart bar horizontal unit="%"
        | Baseline | Pilot
Mobile  | 69.0     | 71.6
Desktop | 77.9     | 78.4
```

The bars compare completed orders per checkout start by device. The headline pools 8,420 checkout starts; it is not an average of the two bars. Refund events are tracked separately.

## Release gates

```limits
Payment latency | 168 / 180 | ms | p95
Duplicate charges | 0 / 0.05 | % | 8,420 checkout starts
Refund ledger lag | 42 / 30 | s | p95
```

The refund gate applies even when shopper-facing metrics improve.

## The two viable options

```compare
* Keep the 10% pilot | Recommended
+ Preserve live evidence about mobile checkout.
- Delay the next expansion window.
~ Choose while refund lag is recovering.
Roll back to v1 | Stop rule
+ Stop feeding the stalled ledger consumer.
- Lose the live comparison until a new pilot starts.
~ Choose if lag exceeds 60 seconds or any charge is duplicated.
```

## Who does what next

- [x] Reconcile the pilot payment sample | Payments | Mon
- [ ] Replay the refund backlog and record p95 lag | Billing | Tue
- [ ] Hold lag below 30 seconds for two consecutive 15-minute windows | Operations | Tue
- [ ] Ask the release lead to approve 25% | Release lead | Wed

## Decision sequence

```timeline
Mon | Observe | Freeze traffic at 10%
* Tue | Verify | Replay and check two windows
Wed | Decide | Expand to 25% only if all gates pass
Thu | Review | Compare the next mobile cohort
```

## Measurement notes

### How to reproduce the counts {fold}

Join checkout starts to the first completed order by checkout ID. Group by device for the chart and pool the same starts for the headline. Compare refund creation and ledger timestamps on the same refund ID. All numbers are illustrative.
