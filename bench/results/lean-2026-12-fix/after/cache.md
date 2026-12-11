---
title: Redis or Memcached?
subtitle: A practical choice for an application cache
lang: en
template: sheet
cols: 2
file: redis-or-memcached
---
For a new cache, I’d pick **Redis** if both options are equally easy for your team to run. Choose **Memcached** when all you need is disposable key-to-value caching and your team already runs it well.

## What’s different? {span=2}

| Dimension | Redis | Memcached |
|---|---|---|
| Cached values | Strings, hashes, sets, sorted sets, and other data types | Opaque values; the application handles serialization |
| Updates | Can update a field or set member without rewriting the whole value | Usually replace the value; also supports counters and compare-and-swap |
| Expiration and eviction | TTLs and configurable memory eviction policies | TTLs and LRU-style eviction within slab classes |
| Restart and failover | Optional persistence and replication; neither is a guarantee against loss | Usually treat each node as disposable; no built-in replication |
| Scaling across nodes | Redis Cluster can shard keys; check multi-key constraints | Clients or a proxy typically distribute keys across nodes |

## Which one fits?

```flow
{Need native data types\nor server-side updates?} -> *Redis: Yes
{Need native data types\nor server-side updates?} -> {Already run Memcached well?}: No
{Already run Memcached well?} -> Memcached: Yes
{Already run Memcached well?} -> Redis: No
```

## When would I choose the other one?

```compare
* Redis
+ Good default if you might cache a leaderboard or update fields independently.
- Persistence, replication, and clustering add operational choices if you enable them.
Memcached
+ A good fit for cache-aside storage of serialized database results.
- If a node drops out, plan for misses and extra load on the database.
```

## What should you test before shipping? {span=2}

Use a production-like mix of key sizes, reads, writes, and TTLs. Compare hit rate, p99 request latency, and memory needed for the same workload. Kill a cache node during the test and watch how much traffic reaches the database. A warm-cache benchmark alone won’t tell you whether either option is safe to lose.

```callout warn Keep the cache disposable
Keep the source of truth outside the cache. Give cached data a TTL, and coalesce concurrent misses for hot keys so they don’t all trigger the same database query.
```
