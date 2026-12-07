# 08 - Advanced: record stats through messaging

**Time:** 40 minutes.
**Requires:** labs 02 and 03.

## Goal

Today the shot handler calls the stats recorder directly, so firing a shot knows about stats.
The game already publishes `game.shot-fired.v1` and `game.ended.v1` for every shot and every finished game.
Move stats recording to a consumer of those events, so stats become a separate concern that the shot handler no longer knows about.

## Open decision

Whether this lab introduces Dapr directly or wraps it is still to be decided with the co-speaker.
The outline below is written for the existing Dapr pub/sub, which every service already uses; adjust once decided.

## Steps

1. Ask the agent to explain how integration events travel today, from the AppHost and the running resources: the `messaging` RabbitMQ resource, the `pubsub` component built from it, the sidecars, and the `integration-events` topic.
   Find `game.shot-fired.v1` (shooter, hit) and `game.ended.v1` (winner) in a trace.
2. Propose the change: remove the recorder call from the shot handler, and add a stats consumer that subscribes to `integration-events` and records shots and wins from those two event types.
   Where should the consumer run: in the Games API or in a separate worker resource?
3. Implement the AppHost wiring for the consumer's subscription; the consumer code is supplied.
   Make recording idempotent with the envelope id, because events can be delivered more than once.
4. Prove a shot still updates the stats, now with a trace that continues from the shot through the broker to the consumer.
5. Update the lab 03 test: the stats change is now eventually consistent, so poll for the outcome with a bounded timeout instead of asserting immediately.

## Evidence of completion

- The shot handler no longer touches the stats database.
- A shot updates the stats through the consumer, visible as one connected trace.
- A redelivered event does not count twice.
- The integration test passes reliably with a bounded wait.

## Agent prompt

> Explain how integration events travel from the Games API to the Events API in this app, citing the AppHost and running resources. Propose moving stats recording from the shot handler to a consumer of game.shot-fired.v1 and game.ended.v1, idempotent on the envelope id. After approval, implement and prove with a trace that a shot updates the stats through the consumer, and update the integration test.

## Discussion

What did we gain (a shot handler that doesn't know about stats, room for more consumers) and what did we pay (eventual consistency, duplicate handling, one more moving part)?
Would you make this change in a real codebase for a feature this small?
