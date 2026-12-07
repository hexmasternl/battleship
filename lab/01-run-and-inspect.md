# 01 - Run and inspect with an agent

**Time:** 20 minutes.
**Requires:** preflight completed.

## Goal

See the AppHost as an executable resource graph, and give a coding agent eyes on the running system through Aspire.

## Steps

1. Start the app from `src/Aspire/HexMaster.Battleship.Aspire` with `aspire run` and open the dashboard.
   Create a game and fire a few shots at the dev bot so there is real telemetry.
2. Run `aspire agent init` for your agent.
   Choose the Aspire skills and the Aspire MCP server, and review the config diff.
   Ask the agent which Aspire tools it now has; it must list real tools, not guess.
3. Have the agent take over the lifecycle (`aspire stop`, then `aspire start --non-interactive`) and describe the graph: frontend, gateway, APIs, table storage, RabbitMQ and the dev bot.
   The Dapr sidecars show up as resources too; for now they are "the plumbing that moves events onto RabbitMQ".
4. Ask the agent to follow one fire-shot request through the traces: browser, gateway, Games API, table storage, event publish, Events API.
   Compare its answer with the dashboard.
   Have it separate observations (from tools) from inferences (from source).
5. Ask the agent where a new feature that stores stats would plug into this graph.
   Keep the answer for lab 02.

## Evidence of completion

- The agent lists real Aspire MCP tools and controls the app with the CLI.
- The agent traced a real request, including the asynchronous event hop, and you confirmed it in the dashboard.
- The game still works.

## Agent prompt

> Using the Aspire MCP tools (CLI as fallback), describe the running app's resources and follow one fire-shot request through its traces, including the event delivered to the browser. Mark which statements come from tools and which from source code.

## Discussion

What did Aspire give each service for free: telemetry, health, service discovery, configuration?
Does a resource showing Running prove the user journey works?
What would the agent have guessed without MCP?
