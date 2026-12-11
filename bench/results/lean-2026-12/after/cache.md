---
title: Redis vs Memcached
subtitle: Which cache fits your application?
lang: en
cols: 2
---

Choose **Redis** for a new app if the cache needs atomic updates to shared state. Choose **Memcached** if all you need is a disposable key-to-value cache, especially if your team already runs it.

## A What tips the choice?

```compare
* Redis | Shared state
+ Use atomic counters for rate limits or sorted sets for rankings.
+ Replication and persistence are available if losing cached state is costly.
- Replication, persistence, and failover add settings to manage.
Memcached | Simple cache
+ Cache rendered pages, query results, or API responses as whole values.
+ Run independent nodes and let the client distribute keys.
- A lost node means misses for its keys until the cache refills.
```

## B What changes in practice?

| Dimension | Redis | Memcached |
|---|---|---|
| Value operations | Strings, hashes, sets, and sorted sets | Opaque values, with counters and compare-and-swap |
| When memory fills | Configurable eviction policy; set a memory limit | Evicts within the slab class that needs space |
| Scaling out | Redis Cluster shards keys; some multi-key commands require one hash slot | A client or proxy typically distributes keys across nodes |

## C Will one be faster?

Benchmark your workload, not the product names. Compare p99 latency and hit rate at the same RAM budget with your real value sizes, TTLs, and read/write mix. Include a node-loss test: the cache that refills without overwhelming your database may be the better choice.

## D What should survive a miss?

For cached data, keep the database as the source of truth. Rebuild on a miss and coalesce simultaneous refreshes for hot keys. If losing state changes correctness, such as resetting a strict quota, define its durability and failure behavior before you choose either cache.
