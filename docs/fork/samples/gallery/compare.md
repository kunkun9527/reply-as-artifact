```compare
* Hold at 5% | Recommended
+ Keeps the retry policy in live use while we measure the queue.
- Delays wider rollout.
~ Review again when lag stays below 30 seconds.
Roll back | Fastest reset
+ Removes the new retry load at once.
- Gives up live evidence until the next canary.
~ Use if the queue keeps growing.
```
