---
title: Should Checkout v2 go live?
subtitle: A release decision, told in six animated scenes
theme: claude
lang: en
---
> Checkout is faster. But one release gate is still red.

## Follow an order
```flow LR
Shopper -> Checkout: Start an order
Checkout -> Payments: Authorize payment
Payments -> Ledger: Record the result
```
> An order starts at [Checkout].
> [Payments] authorizes the charge.
> The [Ledger] records what happened.

## Zoom in on a refund
```sequence
Checkout -> Payments: Request refund
Payments --> Checkout: Accepted
Payments -> Ledger: Send refund event
Ledger --> Payments: Confirm entry
```
> [Checkout] requests a refund.
> [Payments] accepts it.
> The [Ledger] receives the event.
> Only its confirmation closes the loop.

## Watch the conversion lift
```chart bar horizontal unit="%"
        | Baseline | Pilot
Mobile  | 69.0 | 71.6
Desktop | 77.9 | 78.4
```
> Mobile completion rose by 2.6 points.
> Desktop completion rose by half a point.

## Check the release gates
```limits
Payment latency | 168 / 180 | ms | p95
Duplicate charges | 0 / 0.05 | % | pilot
Refund ledger lag | 42 / 30 | s | p95
```
> Payment latency meets the limit.
> No duplicate charges were recorded.
> Refunds took 42 seconds. The limit is 30.

## Make the decision visible
```state LR
[*] -> Hold 10%
Hold 10% -> Expand to 25%: All gates pass
Hold 10% -> Roll back: Stop rule fires
```
> Keep the pilot at [Hold 10%] for now.
> [Expand to 25%] only after all gates pass.
> [Roll back] if lag exceeds 60 seconds or a charge duplicates.

## Give the team a plan
```timeline
Mon | Hold | Freeze traffic at 10%
* Tue | Replay | Clear the refund backlog
Wed | Decide | Check two clean windows
Thu | Review | Compare the next cohort
```
> Today, freeze traffic.
> Tomorrow, clear the backlog.
> Require two clean 15-minute windows before expanding.
> Carry the decision into the next review.
