# 04 - Configure without hardcoding

**Time:** 20 minutes.
**Requires:** lab 02.

## Goal

Use AppHost parameters for settings and secrets instead of hardcoding them.

## Steps

1. Ask the agent to list the AppHost parameters and classify them: ordinary (`game-cleanup-schedule`, `rabbitmq-username`) vs. secret and generated (`rabbitmq-password`, `users-signing-key`).
   Have it explain where generated secrets are persisted, without printing them.
2. Add a non-secret `stats-seed-games` parameter (default, for example, `200`) and pass it to the initializer's supplied options.
3. Override it (user secrets or `-- --Parameters:stats-seed-games=...`) with a fresh database, and have the agent prove the new seed size from the initializer's logs and the leaderboard.
4. Override `game-cleanup-schedule` to `@every 1m` and let the agent verify from Games API logs that the cleanup now runs every minute.
   Restore the defaults.

## Evidence of completion

- A new parameter reaches the initializer and can be overridden without editing source.
- An existing parameter override is proven from runtime logs.
- No secret appears in the diff, logs or the agent transcript.

## Agent prompt

> List this AppHost's parameters and classify them as ordinary or secret without revealing secret values. Propose a stats-seed-games parameter for the supplied initializer. After approval, implement it and prove an override with runtime evidence.

## Discussion

When should a value be a parameter, a resource reference or ordinary app configuration?
Which values must never enter an agent prompt?
