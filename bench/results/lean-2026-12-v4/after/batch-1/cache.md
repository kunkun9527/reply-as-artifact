---
title: Redis vs Memcached for caching
file: redis-vs-memcached
lang: en
cols: 2
---

**Choose Redis** for a new project if both services are equally easy to run. Choose **Memcached** when you only need a disposable cache for serialized values and already have a simpler or cheaper way to run it.

## A What changes between the two? {span=2}

| Decision factor | Redis | Memcached |
|---|---|---|
| What you store | Strings, hashes, sets, sorted sets, and more. Update fields or counters without fetching and rewriting a whole object. | Opaque values. The application serializes objects and replaces the value when it changes. |
| Expiry and eviction | Per-key TTLs. Policies can evict from all keys or only keys with a TTL. A no-eviction policy can reject writes at the limit. | Per-item TTLs. Memory pressure can evict items before their TTL expires. |
| Restarts and failures | Optional persistence and replication. Both have costs, and failover does not guarantee zero lost writes. | No built-in replication. Treat a failed or restarted node as a source of cache misses. |
| Partitioning | Redis Cluster can shard keys. Multi-key commands in Cluster generally require keys in the same hash slot. | Clients or a proxy route keys to nodes, often using consistent hashing to limit reassignments. |

## B What tips a close decision?

- **Cached HTML or API responses:** A Memcached deployment you already operate is a good fit. Switching buys little if reads and writes always use whole values.
- **Cached rankings updated one score at a time:** Use a Redis sorted set. You can update one score and read the top entries without rewriting the ranking.
- **Sessions or other state you cannot lose:** Decide where the authoritative copy lives. Keep it out of an evictable cache, even if persistence is enabled.

## C What should you test before committing?

1. Replay typical traffic with the same memory budget, key sizes, TTLs, and read/write mix. Compare hit rate, tail latency, and cost.
2. Flush a test cache or remove a node. Check whether the database survives the burst of misses. If many requests rebuild the same key, let one request rebuild it while the others wait or use a stale value.
