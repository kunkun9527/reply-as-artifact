---
title: Redis vs Memcached for caching
template: sheet
cols: 2
lang: en
---
Use **Redis** for a new shared cache unless you know you only need disposable key–value entries. In that simpler case, choose **Memcached** if your team already runs it or it costs less at the same hit rate and latency.

## What changes for your application? {span=2}
| Dimension | Redis | Memcached |
| --- | --- | --- |
| Cached values | Strings plus hashes, sets, sorted sets and more. Update a field or ranking without replacing the whole value. | Opaque values. Supports basic atomic operations such as counters and compare-and-set. |
| Memory pressure | Set a memory limit and choose an eviction policy. With some policies, writes can fail instead of evicting keys. | Evicts items under memory pressure. Slab allocation means your item-size mix affects how much fits. |
| Restart and failover | Can use persistence and replicas. Failover can still lose recent writes. | No built-in replication or durable recovery. A lost node typically means cold misses for its keys. |
| Scaling | Cluster mode shards keys. Multi-key operations can require keys to share a hash slot. | Clients or proxies typically distribute keys across independent nodes. |

## What does the choice look like in practice?
- **Rendered pages or serialized API responses:** Store each as one value with a TTL. Memcached can handle the whole job.
- **A live leaderboard or a cache that updates individual fields:** Redis sorted sets or hashes avoid fetching and rewriting each full value in the application.

## What should you verify before switching?
Measure hit rate, p99 latency and memory per live item with your actual key sizes, TTLs and traffic. Compare cost at the same service targets. Neither engine is always faster.

Test an empty cache and a node loss. Check whether the backing store can handle the miss surge. If not, limit concurrent rebuilds for each hot key and spread out expirations with TTL jitter. Keep the source of truth outside the cache.
