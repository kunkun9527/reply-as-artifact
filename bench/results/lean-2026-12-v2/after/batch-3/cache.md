---
title: Redis vs Memcached
subtitle: Choose by workload, not by benchmark headlines
cols: 2
lang: en
---
## A What should you choose? {span=2}
:::callout ok Choose Redis if the cache needs to do more than store blobs
For a new service, choose Redis when you need atomic updates across fields, sorted sets, or server-side logic. Choose Memcached when you only need disposable key-to-blob caching and already operate it well. If either fits and you have a supported service in place, keep it rather than adding another system.
:::

## B What changes between them? {span=2}
| Dimension | Redis | Memcached |
|---|---|---|
| Data model | Strings plus hashes, sets, sorted sets, and other structures. Update individual fields without rewriting the whole value. | Opaque values. The application handles serialization and changes to individual fields. |
| Concurrency | Atomic commands and server-side scripts support compound operations. In Redis Cluster, multi-key operations typically require keys in the same hash slot. | Includes atomic counters and compare-and-swap (CAS), but not general multi-key transactions or server-side scripting. |
| Expiry and eviction | Per-key TTL and configurable eviction. For a dedicated cache, set a memory limit and choose a policy that can evict the intended keys. | Per-item TTL and eviction under memory pressure. Size-class allocation means the mix of item sizes can affect usable capacity. |
| Node loss | Optional replication and persistence can reduce cold rebuilds. Asynchronous replication can still lose recent updates at failover. | Normally disposable. Clients or a proxy distribute keys; losing a node generally means misses for its keys until they refill. |

## C What does that mean in practice?
- **Rendered product cards:** If each card is one serialized value and a miss can rebuild it, Memcached covers the job. Redis works too; don't switch a healthy deployment for feature parity.
- **A cached leaderboard:** Use Redis sorted sets for score updates and rank queries. With Memcached, your application has to calculate and store the ranking itself.
- **Critical state:** If getting a key back is necessary for correctness, treat that state as more than a cache. Set durability and failover requirements separately.

## D How do you settle a close call?
1. Replay realistic key sizes, hit rates, read/write ratios, and hot-key traffic on comparable deployments.
2. Compare p99 latency, hit rate at the same memory budget, eviction rate, and operating cost.
3. Simulate a node loss. Measure refill time and backend load, not just cache throughput.
4. Bound concurrent refills for hot keys and spread expirations. Choose the system that meets your latency target without overwhelming the backend on a cold start.
