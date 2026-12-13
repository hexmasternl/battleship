# Aspire hands-on workshop: labs

These are lab outlines, not finished step-by-step instructions or implemented features.
Attendees start with the application in `src/` and extend it while keeping the game playable.

## Main goal

Learn Aspire in an agentic world.
Every lab is done **agent-first**: the attendee directs a coding agent that uses the Aspire CLI, Aspire skills and the Aspire MCP server to inspect, change and verify the running system.
Each lab also has a manual route (editor, CLI, dashboard), so nobody is blocked without an AI subscription.

## Format

Attendees have 1 to 2 hours in the room and can continue at home.
The **core labs (01 to 03, about 80 minutes)** deliver the promise of the abstract.
The **extension labs (04 to 08)** are independent, self-paced and ordered by usefulness; fast attendees start them in the room, everyone else at home.
The **bonus lab (09)** is optional and not about Aspire: it shows how spec-driven development with OpenSpec gives an agent a richer context, and is not part of the learning outcomes below.
Every lab has a checkpoint branch, so attendees can skip a lab or recover from a broken state.

## Starting point

The application uses Dapr pub/sub over RabbitMQ for integration events.
Dapr stays in the codebase, and attendees install it in the preflight, but **no Dapr or messaging knowledge** is needed for labs 01 to 07.
In those labs the Dapr sidecars are "plumbing that moves events"; messaging is the topic of the advanced lab 08.

## Journey: player stats

Add **player stats** to the game: shots fired, hits, hit rate and wins per player, plus a leaderboard.

- **Data on every action:** a supplied recorder in the Games module stores every shot when it is fired, so each click on the board changes the numbers immediately.
  Nobody needs to finish a game to see data.
- **Data at startup:** a supplied one-shot initializer creates the schema and, in development, seeds a realistic history (fake players and thousands of shots, generated with Bogus).
  The leaderboard is full the moment the app is up.
- **Endpoint:** `GET /games/stats` (leaderboard plus the caller's own stats) under the existing `/games` prefix, so the gateway does not change.

Application code (recorder, repository, SQL, seeding, endpoint) is supplied.
Attendees, through their agent, own the **Aspire composition, client registration, readiness, configuration, telemetry inspection and tests**.

## Labs

| Lab | Attendee change | Aspire focus | Time |
| --- | --- | --- | --- |
| **Before the workshop** | | | |
| [00 - Preflight](00-preflight.md) | Run the preflight script (optionally through an agent) | `aspire doctor`, a machine that runs the app | 10-30 min |
| **Core** | | | |
| [01 - Run and inspect with an agent](01-run-and-inspect.md) | Set up the agent, inspect the running app | AppHost model, dashboard, `aspire agent init`, CLI/MCP, traces | 20 min |
| [02 - Add a stats database](02-stats-database.md) | Add PostgreSQL and the seeding initializer, then break the initializer on purpose | Hosting vs. client integration, `WaitFor`, `WaitForCompletion`, failure states | 35 min |
| [03 - Test the distributed app](03-integration-testing.md) | Add an AppHost-backed integration test | `DistributedApplicationTestingBuilder`, real dependencies | 25 min |
| **Extensions** | | | |
| [04 - Configure without hardcoding](04-configuration.md) | Parameterize the seed size, override existing parameters | Parameters, secrets, references vs. configuration | 20 min |
| [05 - Cache with Redis](05-redis-cache.md) | Add Redis output caching to the stats endpoint | Second integration, cache evidence in traces | 25 min |
| [06 - A custom resource command](06-resource-command.md) | Add a "seed more games" command | Resource commands, agent-invokable automation | 25 min |
| [07 - Agent diagnoses a broken system](07-agent-diagnosis.md) | Let the agent find injected faults from runtime evidence | Evidence-first diagnosis, `aspire start --isolated` | 30 min |
| [08 - Advanced: record stats through messaging](08-advanced-messaging.md) | Move stats recording from the shot handler to an event consumer | Messaging resources, decoupling, eventual consistency | 40 min |
| **Bonus** | | | |
| [09 - Bonus: implement a feature from a spec](09-bonus-spec-driven-change.md) | Apply the OpenSpec change for ship sunk notifications with an agent | None (spec-driven development); Aspire only for verification | 45-60 min |

## Agent loop used in every lab

1. **Inspect:** the agent discovers resources, endpoints, health, logs and traces through Aspire MCP/CLI, not by reading ports from source.
2. **Propose:** the agent proposes the AppHost change (which resources, references and waits) and how to check it works; the attendee reviews before any edit.
3. **Implement:** the smallest AppHost or configuration change; the attendee reads the diff.
4. **Verify:** the agent restarts what is needed, waits for readiness and proves the change with telemetry and tests, citing evidence.

Attendees can explain what the agent changed in the AppHost, and ask for proof (a log line, a trace, a passing test) before accepting "it works".
They also spot an invented resource name or URL.

## Learning outcomes mapped to the abstract

| Workshop outcome | Core | Extensions |
| --- | --- | --- |
| Build and run a distributed application | 01, 02 | |
| Add and configure infrastructure such as databases and messaging | 02 (PostgreSQL); messaging inspected in 01 | 04, 05 (Redis), 08 (messaging) |
| Apply orchestration patterns for reliable startup and execution | 02 (including a deliberate startup failure) | 08 (eventual consistency) |
| Test using integration tests | 03 | 07, 08 |
| Use the Aspire CLI and MCP server to speed up development | every lab | 06, 07 |

Messaging is only inspected in the core labs and added in lab 08; say so honestly when presenting the abstract.

## Preparation and source map

- [Preflight scripts](preflight/README.md): run `bash lab/preflight/preflight.sh` or `& .\lab\preflight\preflight.ps1` before arrival and share the summary.
- [Dev containers](dev-container.md): what a dev container is and how to run this repository's one on Windows, Linux and macOS.
- [Facilitator notes](facilitator-notes.md): preflight, baseline gates, scaffolds and checkpoints.
- [Additional lab ideas](backlog.md): further extensions.
- [AppHost](../src/Aspire/HexMaster.Battleship.Aspire/HexMaster.Battleship.Aspire.AppHost/AppHost.cs): the resource graph.
- [Shot handler](../src/Games/HexMaster.Battleship.Games/Features/FireShot/FireShotCommandHandler.cs): where the supplied stats recorder is called.
- [Integration events](../src/Shared/HexMaster.Battleship.IntegrationEvents/README.md): `game.shot-fired.v1` and `game.ended.v1`, used in lab 08.
- [Aspire tests](../src/Aspire/HexMaster.Battleship.Aspire/HexMaster.Battleship.Aspire.Tests/): existing AppHost model tests.
