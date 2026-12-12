---
title: Redis vs Memcached for caching
template: sheet
lang: en
---

Choose **Redis** for a new shared cache if you need atomic collection updates, built-in replication, or a warm restart. Choose **Memcached** if you only cache disposable values by key and already have a straightforward way to run it.

## A What changes between them? {span=2}

| Dimension | Redis | Memcached |
|---|---|---|
| Stored values | Strings, hashes, sets, and sorted sets | Opaque values; the app handles serialization |
| Updates | Atomic updates to fields and collections; scripts can combine operations | Counters and compare-and-swap; no server-side collection updates |
| Full memory | Configurable eviction policies; can also reject writes | Evicts items within slab classes; sizing and the item-size limit matter |
| Scaling | Redis Cluster shards keys; multi-key operations have slot constraints | Clients or a proxy typically distribute keys across independent servers |
| Node loss | Optional replication and persistence; failover can lose recent writes | No built-in replication; lost nodes cause misses for their keys |

## B What does your app need?

- **Rendered pages or serialized query results:** Get, set, and TTL may cover the whole job.
- **Rate limits:** Redis can increment a counter and set its expiration atomically with a script.
- **Expensive cache refill:** Estimate the load on the backing store during a restart. A warm cache can matter more than steady-state speed.

## C How should you test it? {span=2}

1. Replay your actual key sizes, value sizes, and traffic mix under the same memory budget.
2. Compare p99 latency, hit rate, evictions, and memory use.
3. Restart a node under load. Measure recovery time and the spike in backing-store requests.

## D What should you protect?

```callout warn Design for misses
Keep the database authoritative. Stagger expirations and combine concurrent cache fills for hot keys. This keeps a burst of misses from overwhelming the database.
```
