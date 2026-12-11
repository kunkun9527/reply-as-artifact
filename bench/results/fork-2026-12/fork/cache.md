---
template: sheet
title: Redis vs. Memcached for caching
subtitle: Match the cache to the operations your application needs
lang: en
---
For a new service, I’d start with Redis if both are equally easy to run. Choose Memcached when you only need to cache disposable values and it’s already the simpler option in your stack.

## A What changes with each choice?

| Dimension | Redis | Memcached |
|---|---|---|
| Cached values | Strings plus structures such as hashes, sets, and sorted sets | Opaque values that the application serializes |
| Updates | Atomic operations across richer structures, such as changing one hash field | Basic operations, including atomic counters and compare-and-set |
| Expiration and eviction | Per-key expiration and configurable eviction policies with a memory limit | Per-item expiration and LRU-style eviction within memory size classes |
| Restart and failover | Optional persistence and replication; failover depends on deployment | No built-in replication or restart recovery in a standard deployment |
| Scaling | Redis Cluster can shard keys; some multi-key operations require keys on the same shard | Clients or a proxy typically distribute keys across independent servers |

## B Which workload fits?

```flow
{Need rich server-side operations?} -> Redis: yes
{Need rich server-side operations?} -> {Can every value be rebuilt?}: no
{Can every value be rebuilt?} -> Memcached or Redis: yes
{Can every value be rebuilt?} -> Use a durable source of truth: no
```

- **Rendered pages or database query results:** Memcached is enough when each value can be replaced as a whole.
- **Leaderboards or rolling rate limits:** Redis can update a sorted set or apply an atomic update with expiration logic. A simple counter alone doesn’t require Redis.
- **Lost cache entries would overload the database:** Consider Redis replication or restart recovery. Test how the database handles misses anyway; recovery does not guarantee zero data loss.

## C What should decide a close call?

```callout info Benchmark the workload, not the product
Replay your actual key sizes, read/write mix, and concurrency. Compare p99 latency, hit rate, memory use, and database load after a cache restart.
```

If both meet your targets, use the one your team already knows how to deploy and monitor. For a cache-only Redis instance, set a memory limit and an eviction policy that lets it discard cache entries.
