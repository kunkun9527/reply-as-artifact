---
title: Redis or Memcached for caching?
lang: en
---
For a new cache of disposable, whole objects, I’d choose **Memcached**. Choose **Redis** when the cache needs to do more than return a value, or when starting cold would overwhelm the database.

## What changes for your application?

| Decision | Memcached | Redis |
|---|---|---|
| Updating a cached value | Stores opaque bytes. Supports counters and compare-and-swap for conditional writes. | Hashes let you change one field. Sorted sets let you update a score and query a ranking. |
| Running out of memory | Typically evicts less recently used items within the relevant slab class. | Choose a policy such as approximate LRU or LFU, or reject writes at the limit. |
| Losing a node | Clients typically distribute keys across nodes. A lost shard means misses for its keys. | Replicas can take over with Sentinel or Redis Cluster. Optional snapshots or append-only logs can help rebuild a warm cache. |

## When would I stick with what’s already running?

Suppose your product pages cache rendered HTML for 60 seconds. If your team already runs Redis with spare capacity, I’d keep those pages there rather than operate a second service. First check whether a traffic spike could evict more valuable keys from the same instance.

## How should you test the choice?

1. Replay your actual mix of object sizes and hot keys under the same memory budget.
2. Compare hit rate and end-to-end p99 latency, including the cost of misses.
3. Take one node offline in staging and measure peak database load during recovery.

If many requests rebuild the same missing key at once, coalesce them into one fetch. Neither cache prevents that surge by default.
