---
title: Redis vs. Memcached
subtitle: Pick a cache based on what it must do and what happens when it fails
lang: en
template: doc
---
Choose **Redis** for a new application if you need atomic counters, richer data structures, or replicas. Choose **Memcached** if you only cache replaceable values by key and already have an easy way to run it.

## A What changes with each choice?

| Dimension | Redis | Memcached |
|---|---|---|
| Data model | Strings, hashes, sets, sorted sets, and more | Opaque values; your application encodes and decodes them |
| Updates | Atomic operations on individual fields, counters, and collections | Atomic counters and compare-and-set; no field-level updates inside a value |
| Expiry and memory | Key expiry; configurable eviction under a memory limit | Item expiry; approximate LRU eviction within slab classes under memory pressure |
| Scaling | Redis Cluster shards data; replicas and failover depend on the deployment | Clients or a proxy typically distribute keys across independent servers |
| Restart behavior | Optional disk persistence; replicas can reduce cache loss but may lag | No built-in replication; plan for a cold cache after node loss |

## B Which one fits your workload?

```flow
(Cache workload) -> {Need atomic field updates, collections, or replicas?}
{Need atomic field updates, collections, or replicas?} -> Redis: Yes
{Need atomic field updates, collections, or replicas?} -> {Already run a suitable cache?}: No
{Already run a suitable cache?} -> Keep the existing cache: Yes
{Already run a suitable cache?} -> Compare both on your workload: No
```

A product-page cache that stores whole responses fits either tool. A leaderboard that needs atomic score updates and rank queries fits Redis sorted sets. A basic incrementing counter alone does not require Redis.

## C What should you verify before rollout?

- Compare p99 latency, hit rate, memory use, and cost at the same traffic load and dataset.
- Test a node loss. Check whether the database can handle the burst of cache misses.
- Coalesce concurrent misses for hot keys so only one request rebuilds each value.

```callout warn A cache miss must be safe
If a value cannot disappear without breaking correctness, do not treat it as disposable cache data. Keep an authoritative copy elsewhere or design storage explicitly for durability.
```
