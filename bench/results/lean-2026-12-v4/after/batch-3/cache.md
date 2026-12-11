---
title: Redis vs. Memcached for caching
lang: en
template: sheet
cols: 2
---
Choose Redis for a new service unless the cache is strictly disposable key/value data and your team already runs Memcached well. Keep the database as the source of truth either way.

## A What changes between them? {span=2}

| Dimension | Redis | Memcached |
|---|---|---|
| Stored values | Strings plus structures such as hashes, sets, and sorted sets. Update parts of a value without replacing the whole object. | Opaque byte values. The application encodes and decodes objects. |
| Atomic updates | Supports richer operations, such as incrementing a counter and managing its expiration atomically with a script. | Supports increments, decrements, and compare-and-swap. More complex updates live in the application. |
| Expiration and eviction | Per-key TTLs. Configure a memory limit and eviction policy for the cache workload; a key can disappear before its TTL. | Per-item TTLs. Memory pressure can evict items before they expire. |
| Scaling and recovery | Redis Cluster shards keys. Replication and persistence are available, but optional for a disposable cache. | Commonly sharded by clients or a proxy. Losing a node normally means rebuilding that shard's cached entries. |

## B When would I pick Memcached?

Suppose an API caches serialized responses. It only reads, replaces, and deletes whole values, and the backend can refill a lost shard without overload. If Memcached is already operated reliably, keep it. Moving to Redis buys little for that workload.

## C What should I build in either case?

- Use cache-aside: read the cache first, fetch from the database on a miss, then fill the cache with a TTL.
- Invalidate affected keys after a successful database write. Use TTLs to limit how long a missed invalidation can leave data stale.
- Coalesce concurrent fills for hot keys so a single miss doesn't send a burst of identical queries to the database.
- Monitor hit rate, evictions, tail latency, and database load during cache loss.
