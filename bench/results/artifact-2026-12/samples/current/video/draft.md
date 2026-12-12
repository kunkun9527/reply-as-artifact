---
title: One record, three cache lookups
subtitle: The scene titles show elapsed time in the cache, not playback time.
lang: en
---
## 0 s · Cache miss
```sequence
Client -> Cache: Request K
Cache -> Origin: K absent · fetch K
Origin --> Cache: Return K
note Cache: Store K for 30 s · expires at t = 30 s
Cache --> Client: Return K
```
> At zero seconds, the client asks for record K.
> The cache doesn't have K yet, so it asks the origin.
> The origin sends the record back.
> The cache keeps a copy that's valid for 30 seconds.
> The client gets K on this request too.
## 10 s · Cache hit
```sequence
Client -> Cache: Request K
note Cache: K valid · 20 s left
Cache --> Client: Return cached K
note Origin: No request
```
> Ten seconds later, the client asks for K again.
> The copy still has 20 seconds left before it expires.
> The cache answers with that copy.
> This time, the origin doesn't have to do anything.
## 31 s · Expired entry
```sequence
Client -> Cache: Request K
note Cache: K expired at 30 s
Cache -> Origin: Fetch fresh K
Origin --> Cache: Return fresh K
Cache --> Client: Return fresh K
```
> At 31 seconds, the client asks for the same record.
> The old copy expired a second ago, so it can't answer this request.
> The cache goes back to the origin for fresh K.
> The origin sends back the current record.
> The client gets fresh K, not the expired copy.
