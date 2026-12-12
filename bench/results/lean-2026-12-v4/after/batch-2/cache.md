---
title: Redis vs. Memcached
subtitle: Choosing a cache for your application
lang: en
---

## What should you choose? {span=3}

```callout ok My pick
Choose Redis if you need atomic updates beyond a single value or want a cache that can survive a restart. Choose Memcached for disposable key-to-blob caching when you can rebuild the cache cheaply. If your team already runs one and it meets your needs, keep it.
```

## What changes in practice? {span=2}

| Dimension | Redis | Memcached |
|---|---|---|
| Cached values | Strings, hashes, sets, and sorted sets. The server can update a hash field or a ranked member in place. | Opaque values. To update one field of a serialized object, the app rewrites the object. |
| Concurrency | Transactions or scripts can group operations. In Redis Cluster, multi-key operations generally need keys in the same hash slot. | Atomic operations on individual keys, including counters and compare-and-swap. No multi-key transactions. |
| Memory pressure | Configure a memory limit and eviction policy. A no-eviction policy rejects writes rather than removing keys. | Evicts items to reuse memory. Size classes can make eviction uneven across item sizes. |
| Restarts and node loss | Optional persistence can restore data on restart. Asynchronous replication can lose recent writes during failover. | A typical deployment shards keys across independent servers in the client. If a server disappears, its share of the cache goes cold. |

## What should you test first?

- Match the test to your production key sizes, TTLs, read/write mix, and memory budget.
- Compare hit rate, p99 latency, and database load at peak traffic. Neither product is always faster.
- Restart a cache node during the test. If misses overload the database, coalesce concurrent requests for the same key and test again.
