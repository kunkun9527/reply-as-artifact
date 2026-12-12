---
title: Redis or Memcached?
eyebrow: Choosing a cache
cols: 2
---
I'd choose Memcached for disposable results like rendered pages. I'd choose Redis if the app needs to change part of a cached result or a cold restart could overwhelm the database.

## A What the cache handles {span=2}
| Decision | Memcached | Redis |
|---|---|---|
| Update one product in a cached cart | Fetch the cart, edit it and replace it. Use compare-and-swap to detect conflicting writes. | Use a hash keyed by product ID. One atomic `HINCRBY` changes the quantity. |
| Recover after a restart | Plan for misses and refills from the source. | Optional snapshots or an append-only log can restore a warm cache. They add disk I/O. |
| Free memory under pressure | Items of similar sizes compete for space within slab classes. | Set a memory limit and choose a policy, such as evicting the least frequently used keys. |
| Lose a node | Clients typically remap keys to surviving nodes. | Redis Cluster can promote a replica if one is available and a majority of primary nodes can vote. |

## B When I’d keep the existing cache
If you already run Redis with spare capacity, I’d use it for page caching too. Adding a second service means another deployment to monitor and patch.

Check whether a surge of page writes could evict more valuable entries before sharing an instance.

## C How to break a tie
Replay the same traffic with equal memory budgets. Preserve the mix of object sizes and the busiest keys.

Compare hit rate and 99th-percentile latency. Then take one node offline and measure peak database load while the cache recovers.
