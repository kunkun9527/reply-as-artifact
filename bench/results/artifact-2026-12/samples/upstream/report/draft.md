---
template: doc
title: Warehouse rollout pilot report
subtitle: Fictional pilot · Monday to Thursday
---
## A Headline measures

| Measure | Actual | Goal or ceiling | Status |
| --- | ---: | ---: | --- |
| Orders inspected | 120 | 100 goal | ok Above goal |
| Exceptions | 3 | 5 ceiling | ok Below ceiling |
| Median cycle time | 18 min | 15 min goal | warn Above goal |

## B Daily median cycle time

```chart line unit=min
| Daily median | Goal
Monday | 24 | 15
Tuesday | 22 | 15
Wednesday | 19 | 15
Thursday | 18 | 15
```

## C Rollout decision

Cycle time improved each day, but Thursday’s median was still 3 minutes above goal.

1. Keep the pilot at its current size.
2. Record the median cycle time each day.
3. Reconsider expansion only after two consecutive days at 15 minutes or less.
