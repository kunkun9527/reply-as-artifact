---
title: Redis vs Memcached for caching
cols: 2
---
Choose Redis for a new shared cache unless you know it only needs disposable values and Memcached is simpler to operate in your environment. Keep whichever service you already run well if it meets the workload.

## Which one fits? {span=2}

```compare
* Redis | Default for a new shared cache
+ Update counters or individual fields without rewriting the whole value.
+ Use replicas to reduce cold-cache impact when a node fails, with failover configured.
- Memory limits, eviction, and failover need explicit configuration.
Memcached | Best fit for disposable blobs
+ Store rendered pages, serialized objects, or query results with a TTL.
+ Add independent cache servers and distribute keys through your client.
- A failed node loses its keys; your application must absorb the misses.
```

## What changes in production?

| Dimension | Redis | Memcached |
|---|---|---|
| Value model | Strings plus structures such as hashes and sorted sets | Opaque values plus simple operations such as counters and compare-and-swap |
| Memory pressure | Set a memory limit and choose a policy, such as all-keys LRU | Evicts under pressure within slab classes; item sizes affect usable capacity |
| Restart behavior | Persistence is optional; disable it for a disposable cache unless warm restarts justify the cost | A typical restart starts cold |

## What should you test before committing?

- Replay a realistic mix of key sizes, TTLs, and reads and writes at the same memory budget. Compare hit rate and p99 latency, not just peak requests per second.
- Drop a cache node. Measure the resulting load on your database and how long it takes to recover.
- If hot keys expire together, spread out expirations and coalesce concurrent misses. Either cache can overwhelm the database without these protections.
