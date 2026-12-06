# 02 - Add a stats database

**Time:** 35 minutes.
**Requires:** lab 01, checkpoint `lab-02-start` (adds the supplied stats code, switched off).

## Goal

Add PostgreSQL through Aspire, connect the Games API with a client integration, and make startup order explicit: the API must not serve stats before the schema and seed data exist.

## What is supplied

- A stats recorder called by the shot handler for every shot, plus a Postgres repository.
- `GET /games/stats`: the leaderboard and the caller's own stats.
- A one-shot initializer project that creates the schema, seeds a realistic history in development and exits with 0 (nonzero on failure).
- All of it expects a database connection named `stats-db`.

## Steps

1. Ask the agent to find the PostgreSQL hosting and client integrations (`aspire add`, Aspire docs) and propose the AppHost change before editing:
   - a `postgres` server and a `stats-db` database;
   - the initializer as a resource with a reference to `stats-db`, waiting for it;
   - the Games API with a reference to `stats-db`, waiting for the initializer to **complete** (`WaitForCompletion`).
2. Review the proposal: why does the Games API wait for completion of the initializer rather than only for the database?
3. Let the agent implement it, including the Npgsql client registration in the Games API with the matching name.
   No hand-written connection strings.
4. Have the agent restart and prove the order from runtime state: database healthy, initializer finished with exit code 0, Games API running.
5. Open `/games/stats` (via the API reference link on the `games-api` resource, signed in as your user): the seeded leaderboard is there.
6. Fire a shot in the game and refresh: your stats change immediately.
   Ask the agent to show the database spans in the trace of that shot.
7. Break it on purpose (5 minutes): turn on the initializer's development-only failure switch and restart.
   Have the agent show the nonzero exit code, the initializer's logs and the Games API waiting instead of starting without a schema.
   Turn the switch off and confirm recovery.

## Evidence of completion

- PostgreSQL, the initializer and the Games API start in the right order without sleeps or polling.
- A failed initializer keeps the Games API from starting, and the agent showed why from runtime state.
- The leaderboard shows seeded data right after startup, and your own shots change your stats.
- Database spans are visible in traces; no connection string or secret appears in logs or the agent transcript.

## Agent prompt

> Find the Aspire PostgreSQL hosting and client integrations. Propose a stats-db database, the supplied stats initializer as a resource, and the references and waits needed so the Games API never serves stats before the schema and seed exist. Wait for my approval, then implement and prove the startup order and a stats update after one shot with runtime evidence.

## Discussion

Reference vs. `WaitFor` vs. `WaitForCompletion`: what does each one guarantee?
A failed stats initializer now blocks the whole Games API, so gameplay stops too: is that the right blast radius?
The Games module now uses table storage and PostgreSQL: is a separate read model a good reason for a second store?
