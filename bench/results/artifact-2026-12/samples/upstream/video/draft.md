---
title: The life of a cached record
subtitle: Record K in three requests
theme: 3b1b
---
> Follow record K on the request clock. Watch when the cache needs the origin.

## 0 seconds · Cache miss
```sequence
Client -> Cache: Request K
Cache -> Origin: Fetch K (miss)
Origin --> Cache: Return K
note Cache: Store K until 30 seconds
Cache --> Client: Serve K
```
> The client asks for record K.
> K isn't in the cache yet, so the cache asks the origin.
> The origin returns K.
> The cache keeps a copy for 30 seconds.
> The client gets the record.

## 10 seconds · Cache hit
```sequence
Client -> Cache: Request K again
note Cache: K is valid (20 seconds left)
Cache --> Client: Serve cached K
note Origin: No request
```
> Ten seconds in, the client asks for the same record.
> The cached copy still has 20 seconds left.
> This time the cache can answer on its own.
> The origin does no work on this request.

## 31 seconds · Expired
```sequence
Client -> Cache: Request K again
note Cache: Old copy expired at 30 seconds
Cache -> Origin: Fetch K (expired)
Origin --> Cache: Return fresh K
Cache --> Client: Serve fresh K
```
> At 31 seconds, the client asks for K again.
> The old copy is past its deadline.
> Instead of using it, the cache goes back to the origin.
> The origin sends a fresh copy.
> The client gets fresh K.
