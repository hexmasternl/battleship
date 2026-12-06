# 06 - A custom resource command

**Time:** 25 minutes.
**Requires:** lab 02 (lab 04 recommended).

## Goal

Extend the dashboard and CLI with a development command, and let the agent use it as a tool.

## Steps

1. Look at the existing commands on the `devbot` resource in the dashboard (set intelligence, auto-join, join game) and how the AppHost defines them.
2. Ask the agent to propose a `seed-games` command on the stats initializer or the Games API resource that adds a batch of seeded games through the supplied seeding code.
   It must be development-only, validate its input and never delete data.
3. Implement it, run it from the dashboard and watch the leaderboard change.
4. Ask the agent to run the command itself through the Aspire MCP tools or CLI, and prove the effect.

## Evidence of completion

- The command appears in the dashboard and works.
- The agent invoked it through Aspire, not by calling the database directly.
- The command is unavailable outside run mode.

## Agent prompt

> Inspect how the devbot resource defines its dashboard commands. Propose a development-only seed-games command that adds seeded games through the supplied seeding code. After approval, implement it, run it through the Aspire tools yourself and prove the leaderboard changed.

## Discussion

Which development chores in your own projects could be resource commands that both humans and agents can run?
