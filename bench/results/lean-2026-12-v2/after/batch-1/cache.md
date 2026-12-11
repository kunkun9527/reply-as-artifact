---
title: Redis vs. Memcached for caching
subtitle: When a plain cache is enough
lang: en
---
Choose Redis for a new cache if you need server-side data structures or built-in replication. Choose Memcached if the job is just expiring values by key and you can tolerate losing part of the cache when a node fails.

## A Which fits your workload? {span=3}
```compare
* Redis | Default when features matter
+ Cache ranked results in sorted sets or update individual fields in a hash.
- More operating choices: set a memory limit and eviction policy, and decide whether to enable persistence.
Memcached | Plain cache
+ Keep the API simple for cached HTML fragments, serialized query results, or API responses.
- Size the origin for cold misses when a node drops out.
```

## B What differs in production? {span=2}
| Dimension | Redis | Memcached |
|---|---|---|
| Memory pressure | Configurable eviction policies. With `noeviction`, writes that need more memory can fail at the limit. | Typically evicts older entries from the relevant item-size class when it runs out of space there. |
| Adding nodes | Redis Cluster can shard keys across nodes. Check whether your multi-key operations require keys in the same slot. | Typically, the client or a proxy assigns keys to nodes. Changing the pool can remap keys and cause misses. |
| Losing a node | Replicas and failover can preserve a warm cache, but replication is asynchronous and recent writes can be lost. | There is no built-in replication. Entries on the failed node must normally be fetched again from the source. |
| Restarting | Optional snapshots or an append-only file can help restore the cache. | Normally treat the cache as cold after restart. |

## C What should you test?
- Replay your actual key sizes, hit ratio, read/write mix, and concurrency. Compare p99 latency, memory cost at the same hit rate, and load on the backing service.
- Test a cold start and a lost node. Set TTLs that match freshness needs, and stagger expiry or coalesce concurrent misses on hot keys.
