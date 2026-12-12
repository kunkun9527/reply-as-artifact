---
title: Redis or Memcached for caching?
lang: en
---
I’d choose **Memcached** for disposable results like rendered HTML or serialized database rows. I’d choose **Redis** if a cache miss can overwhelm the database or the app needs to work with parts of a cached value.

## What changes the choice?

| Workload | Memcached | Redis |
|---|---|---|
| Read a whole object | Store bytes under a key with an expiry. | A string key does the same job. No need to switch if you already run Redis. |
| Update a shopping cart | Use compare-and-swap to replace the cart. Retry if another writer won. | Use a hash. One atomic HINCRBY adjusts a single item’s quantity. |
| Lose a cache node | Clients typically redistribute keys. Expect misses for the affected data. | Replicas can take over with Sentinel or Redis Cluster. Budget extra memory and allow for replication lag. |
| Run out of memory | Eviction generally happens within a size class. A burst of large entries can displace other large ones. | Set a memory limit and an eviction policy. For a dedicated cache, allkeys-lfu favors frequently used keys. |

## How I’d break a tie

Replay the same traffic at equal total memory cost. Include hot keys and the actual distribution of object sizes. Compare hit rate and p99 request latency, then take one node offline and measure peak database load.

If many requests try to rebuild the same key at once, coalesce them into one fetch. Neither cache prevents that stampede by default.
