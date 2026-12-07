# 05 - Cache with Redis

**Time:** 25 minutes.
**Requires:** lab 02.

## Goal

Add a second piece of infrastructure and prove its effect from telemetry rather than from code.

## Steps

1. Ask the agent to find the Aspire Redis hosting integration and the Redis output caching client integration, and propose the AppHost change: a `cache` resource referenced and awaited by the Games API.
2. Let it implement the registration and apply output caching to `GET /games/stats` only, with a short expiry (for example 10 seconds).
   Make sure the cache varies by caller, because the response contains the caller's own stats.
3. Call the endpoint a few times and have the agent prove from the traces that the first call queries PostgreSQL and the following calls do not.
4. Fire a shot and refresh immediately: the stats are stale until the cache expires.
   Have the agent explain this from the traces.
5. Optional: evict the cache entry when a shot is recorded and compare.

## Evidence of completion

- Redis starts as an Aspire resource and the Games API reaches it without a hardcoded connection.
- Traces show cache hits without database spans and misses with them.
- You can explain the freshness trade-off you chose.

## Agent prompt

> Find the Aspire Redis hosting and output caching integrations. Propose caching GET /games/stats per caller with a short expiry. After approval, implement and prove from traces which requests hit the database and which were served from the cache.

## Discussion

Is caching worth it for this endpoint?
What would change if the Games API ran more than one instance?
