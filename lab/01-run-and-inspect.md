# 01 - Run and inspect with an agent

**Requires:** preflight completed.

## Goal

Use the AppHost and dashboard to explain how the app's services fit together.
Connect your coding agent to Aspire, then follow a shot from the browser through the backend and back as an event.

## Steps

You can also work through this lab without a coding agent: run the commands yourself, inspect resources and traces in the dashboard, and read the AppHost for the dependency wiring.
Skip the agent setup step if you take this route.

1. Open a terminal in `src/Aspire/HexMaster.Battleship.Aspire` and start the app with `aspire run`.
   Open the dashboard using the URL in the terminal output.
2. Open the frontend from its endpoint in the dashboard.
   Create a game and wait for the dev bot to join.
   Place your ships, select Ready, and fire a few shots when it is your turn to generate telemetry.
3. Run `aspire agent init` for your coding agent from the same directory, using a second terminal while the app runs.
   Choose the Aspire skills and the Aspire MCP server, and review the config diff.
   Ask your agent to list its available Aspire tools and use them to inspect the running app.
4. Ask your agent to restart this app with the Aspire CLI (`aspire stop`, then `aspire start --non-interactive`).
   Open the dashboard for the restarted app and check the resource states.
5. Ask your agent to explain the connections between the frontend, gateway, APIs, table storage, RabbitMQ and dev bot.
   Compare the explanation with the dashboard resources and the AppHost wiring.
   The Dapr sidecars appear as resources too; for this lab, think of them as "the plumbing that moves events onto RabbitMQ".
6. Open the frontend from the restarted app's dashboard and fire another shot in a game.
   Note the game code and the time so you can find your request among the bot's requests.
7. Give your agent the prompt below to follow that shot through the backend traces.
   In the dashboard's traces, look for the gateway request, Games API handling, table storage calls, event publication and Events API processing.
   Check the game in the browser for the resulting update as well.
   Compare the trace details with the agent's explanation, noting which parts you can see in telemetry and which it explains from source code.
   If a hop is missing, record where the trace stops and inspect the relevant resource's logs.
8. Ask your agent where a new feature that stores player stats would fit in this graph.
   Save the answer and your trace notes for lab 02.

## Evidence of completion

- You can identify the app's resources and explain their connections.
- You have restarted the app with the CLI, through your agent or yourself.
- You can point to a shot request in the dashboard and follow its asynchronous event hop to the Events API.
- The game still works, and you have checked the browser update alongside the trace.

## Agent prompt

> Using the Aspire MCP tools (CLI as fallback), describe the running app's resources and follow one fire-shot request through its traces, including the event delivered to the browser.
> Mark which statements come from tools and which from source code.

## Discussion

How does Aspire help each service with telemetry, health, service discovery and configuration?
Does a resource showing Running prove the user journey works?
What could you learn from the running app that you could not confirm by reading the source alone?
