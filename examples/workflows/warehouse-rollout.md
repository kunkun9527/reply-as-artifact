---
title: Warehouse scan rollout
subtitle: Pilot results, evidence limits, and the next release gate
eyebrow: Operations report · Synthetic example
template: doc
theme: claude
lang: en
---
Expand the new scan screen to the east aisle on day shift only. Keep night shift on the old screen until the Wi-Fi handoff test passes. All sites, counts, and dates in this report are fictional.

## Decision at a glance

```stats
*12.6 s | Median scan time | 3.4 s faster {ok}
2 of 3 | Pilot shifts met both gates
1 | Open release risk | Night handoff {warn}
```

This report covers one distribution center and one device model. It supports a limited rollout, not a change to every site. The old screen stays available until the east aisle can recover from a network drop without losing a scan.

## Scan times by shift

```chart bar horizontal unit=" s"
        | Old screen | Pilot screen
Morning | 16.0 | 12.4
Day     | 15.8 | 12.6
Night   | 16.7 | 13.2
```

The chart shows per-shift medians. The summary card uses the median across all scans, not the median of the three shift medians. The speed gate was a median of 14 seconds or less per shift.

## What held back night shift

| Shift | Pilot scans | Failed uploads | Release gate |
| --- | ---: | ---: | --- |
| Morning | 520 | 1 | [[Pass|ok]] |
| Day | 610 | 2 | [[Pass|ok]] |
| Night | 248 | 5 | [[Hold|warn]] |
{table sort}

A failed upload is a scan that needs the operator to rescan the label. The gate was no more than 0.5% failed uploads; night shift reached 2.0%. Four of the five failures came from the same aisle. The logs show where the failures clustered, but do not prove that access-point roaming caused them.

## Release risks

| Risk | Level | Evidence needed to close |
| --- | --- | --- |
| Upload fails during a Wi-Fi handoff | risk:high | No lost scans in 20 forced handoffs with the screen locked |
| Staff cannot find the old screen | risk:med | A supervisor switches back in under two minutes |
| Metrics count training scans | risk:low | Match the export count to a tagged batch of 30 scans |

The shift lead owns the stop decision. An average for the whole warehouse cannot override a failing shift.

## Rollout and stop rules

- [x] Record the old-screen baseline | Mira | Jun 3
- [ ] Test rollback on a spare device | Devon | Jun 6
- [ ] Open the east aisle to day shift | Noor | Jun 7
- [ ] Run the night-shift handoff test | Mira | Jun 8

Collect at least 200 real scans before the first rate check. After that, stop if more than 1 of the last 200 scans needs a rescan or if an upload is lost during a handoff. Switch to the old screen, keep the device logs, and open a new pilot only after a clean handoff test.

## How the pilot was measured

### Sample rules {fold}
Start the timer when the operator opens the scan screen; stop it when the server confirms the upload. Exclude training devices, unreadable labels rejected before upload, and scans recorded during the first 15 minutes of each shift. Count a rescan once, against the original attempt.

### Limits of the evidence
No holiday volume, freezer aisle, or second device model was tested. Before a site-wide rollout, repeat the test on the second model and collect a fresh night-shift baseline.
