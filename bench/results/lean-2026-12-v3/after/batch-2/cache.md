---
title: Redis vs Memcached for caching
subtitle: Which one should you choose?
file: redis-vs-memcached
cols: 2
lang: en
---

Choose **Redis** when the application needs to update parts of cached data, or when Redis is already your team's supported cache. Choose **Memcached** when all you need is disposable key-to-value caching and you can run it just as easily. If you already have a healthy cache, don't switch without a concrete reason.

## A What changes if you choose one over the other? {span=2}

| Dimension | Redis | Memcached |
|---|---|---|
| Data model | Stores strings and structures such as hashes, sets and sorted sets. Can update a field or member without rewriting the whole value. | Stores opaque values. The application usually serializes and replaces the whole object. |
| Expiration and eviction | Supports key TTLs. Set a memory limit and pick an eviction policy; a no-eviction policy can reject writes when memory runs out. | Supports key TTLs. It can evict live entries under memory pressure, even before their TTL. |
| Scaling and recovery | Supports replication and clustered sharding. Optional persistence can warm a cache after restart. | Typically distributes keys across independent servers through the client or a proxy. A lost node's in-memory entries must be rebuilt. |
| Best fit | Cached leaderboards that need score updates, or cached objects with independently updated fields. | Rendered HTML fragments, API responses and database results stored as whole objects. |

## B What happens on a cache miss?

```flow TB
(Check cache) -> (Return cached value): hit
Check cache -> [(Read source)]: miss
Read source -> Cache value with TTL -> (Return fresh value)
```

```steps
Check cache: Treat a cache timeout as a miss only within the origin's load budget.
Read source: Coalesce concurrent misses for the same key so they don't all hit the database.
Cache value with TTL: Vary expiration times slightly so hot entries don't all expire at once.
```

## C What should settle a close call?

Test with the same memory budget, payload sizes and traffic mix. Compare **hit rate, p99 latency and database load** at steady state and after a cache restart. A faster cache hit doesn't help if more requests miss and go to the database.

Keep the database as the source of truth. Invalidate affected cache entries after writes, and set TTLs based on how long readers can tolerate stale data.
