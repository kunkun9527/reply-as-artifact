---
title: Warehouse rollout pilot
eyebrow: Fictional rollout · Monday–Thursday
layout: report
---

## Pilot scorecard

```stats
120 | Orders inspected | Goal: 100 {ok}
3 | Exceptions | Ceiling: 5 {ok}
*18 min | Median cycle time | Goal: 15 min {warn}
```

## Daily median cycle time (minutes)

```chart line unit=min
| Daily median | Goal
Monday | 24 | 15
Tuesday | 22 | 15
Wednesday | 19 | 15
Thursday | 18 | 15
```

## Rollout decision

Cycle time fell every day but still missed the target. Keep the pilot at its current size until the daily median is 15 minutes or less on two consecutive days.

### Next actions

- Keep order volume at the current pilot level.
- Record the median cycle time each day.
- Review expansion once two consecutive days meet the target.
