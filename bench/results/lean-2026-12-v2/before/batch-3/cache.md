---
title: Redis vs Memcached
subtitle: Choosing a cache for an application
file: redis-vs-memcached
---
Choose **Memcached** for a new cache that only stores replaceable blobs. Choose **Redis** when the application needs atomic updates to structured data or built-in replication.

## A What changes with the choice?

| Dimension | Memcached | Redis |
| --- | --- | --- |
| Data model | Opaque values, such as serialized JSON | Strings, hashes, sets, sorted sets, and other types |
| Updates | Basic operations, including counters and compare-and-swap | Update a field, set member, or score atomically without replacing the whole value |
| Memory pressure | Evicts items to make space; item size affects how memory is used | Set a memory limit and choose an eviction policy; some policies can reject writes |
| Scaling and recovery | Clients or proxies typically distribute keys. Lost nodes mean misses for their keys. | Supports replication and clustering. Persistence is optional and does not guarantee that every write survives failover. |

## B What stays the same?

```flow LR
Request -> {Cached?}
{Cached?} -> Return value: hit
{Cached?} -> Read source: miss
Read source -> Cache with TTL
Cache with TTL -> Return value
```

With this cache-aside pattern, the database remains the source of truth. A TTL sets how long an entry can live. If stale reads matter, plan how writes invalidate or refresh the entry.

## C What tips the decision?

- **Cached product pages or API responses:** Use Memcached if the app replaces each value as a whole and can handle cold misses.
- **A cached leaderboard:** Use Redis if the app needs to update individual scores and fetch the top entries without rewriting the list.
- **A team already running one well:** Keep it if it meets the requirements. A second service adds another set of alerts and failure modes.

## D What should you verify before shipping?

```callout warn A cold cache can overload the database
Test a restart or node loss. Coalesce concurrent misses for the same key to avoid duplicate reads. Add some randomness to expiration times so batches of keys do not expire together.
```

Replay realistic key sizes, read/write mix, and traffic bursts. Compare hit rate, p99 latency, and memory use at the same workload. Neither product is universally faster.
