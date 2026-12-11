---
title: Redis vs. Memcached
subtitle: Choose the simplest cache that meets your requirements
file: redis-vs-memcached
cols: 2
---

Use **Memcached** for disposable key-to-value caching when both are equally easy to operate. Choose **Redis** when you need richer operations, replication, or faster recovery through persistence.

## A What changes between them?

| Dimension | Memcached | Redis |
|---|---|---|
| Data model | Opaque values, plus counters and compare-and-set | Strings, hashes, sets, sorted sets, and more |
| Expiration and eviction | Per-item expiration; evicts eligible items under memory pressure | Per-key expiration; configurable eviction, including policies that evict only keys with an expiration |
| Scaling out | Clients or a proxy route keys across independent servers | Redis Cluster shards keys; some multi-key operations require keys in the same slot |
| Losing a node | Affected keys become misses unless an external layer provides redundancy | Replicas can support failover; optional snapshots or an append-only log can help restore data |

## B Which fits your app?

```flow
{Need rich data operations, native replicas, or persistence?} -> Redis: Yes
{Need rich data operations, native replicas, or persistence?} -> {Already run one cache well?}: No
{Already run one cache well?} -> Keep the existing cache: Yes
{Already run one cache well?} -> Memcached: No
```

Pick Memcached for rendered fragments or serialized query results. Pick Redis for a leaderboard that updates and reads scores in rank order without reloading the whole object.

## C What if the cache fails?

```callout warn Make misses safe
Keep the database as the source of truth. Coalesce concurrent misses for the same hot key, and add jitter to expiry times so keys do not expire together.
```

## D How do you break a tie?

Test with your real value sizes, key popularity, and read/write mix. Compare hit rate, p99 latency, and memory cost under the same memory budget. Restart a node and measure how much extra load reaches the database.
