# Facilitator preparation

## Easy start

Attendees have 1 to 2 hours, so setup must not eat the session.

- Publish the **[preflight](00-preflight.md)** (script plus optional agent prompt) and ask attendees to run it before arrival and paste the summary.
- Offer a **devcontainer / Codespaces** fallback for laptops that cannot run the preflight; verify Docker-in-Docker and `dapr init` work there.
- Provide **checkpoint branches** (`lab-02-start`, `lab-03-start`, ...) so attendees can skip a lab or recover from a broken state.
- Show lab 01 live, agent and all, while attendees follow along.

## Baseline gates

- Select and record a known-good starting commit.
- Pin the Aspire SDK, hosting, testing and CLI versions; the AppHost uses SDK 13.6.1.
  Check every command in the labs (`aspire agent init`, `aspire start --isolated`, `aspire add`, `aspire otel ...`) against the pinned CLI.
- Check whether `dapr init --slim` is enough for this baseline; it avoids extra containers.
- Verify a connected trace for a fire-shot request through the Dapr hop to the Events API (lab 01 relies on it).
- Pin and pre-pull the PostgreSQL and Redis images.
- Verify `DistributedApplicationTestingBuilder` starts the AppHost with Dapr sidecars, and that tests do not reuse the persistent Azurite instance.
- Verify the pinned Aspire MCP server can run resource commands (lab 06); otherwise use the CLI route.
- Decide how attendees call `GET /games/stats` with a token (it follows the `/games` authorization): the API reference UI with a token, a supplied `.http` file, or a frontend view.

## Attendee prerequisites

Git, an editor, .NET 11 SDK, the pinned Aspire CLI, a container runtime, Node/npm for the Angular frontend, and the Dapr CLI with `dapr init` (the AppHost refuses to start without it).
Attendees install Dapr but do not need to learn it before lab 08.
A coding agent with MCP support (Claude Code, GitHub Copilot in VS Code, or similar) is strongly recommended; every lab also has a manual route.
No cloud subscription is needed.

## Required scaffolds

- **Stats feature in the Games module** (checkpoint `lab-02-start`, switched off until wired): a recorder called by the shot handler that logs and swallows its own errors, a Postgres repository, `GET /games/stats`, all expecting a connection named `stats-db`.
- **Stats initializer project:** creates the schema, seeds a realistic history with Bogus in development, honours a seed-size option, has a development-only failure switch and exits 0 or nonzero.
- **Test fixture shell** around `DistributedApplicationTestingBuilder` and a gateway client helper that creates users and a game, places ships and fires a shot.
- **Fault branch** for lab 07 with two or three faults visible in runtime evidence.
- **Stats consumer** for lab 08, idempotent on the envelope id, once the messaging decision is made.
- Solution checkpoints after every lab and a short recovery guide.

Follow the repository's OpenSpec git flow when implementing these.

## Teaching rhythm

Every lab uses **inspect, propose, implement, verify** with the agent.
Attendees must still be able to explain references, waits and health themselves, and challenge an agent claim without evidence.
If someone is debugging SQL, seeding, the frontend or Dapr, hand them the checkpoint and move on.

## Rehearsal checklist

- Run every lab from its checkpoint on a clean machine, on macOS (arm64) and Windows, once agent-first and once manually.
- Prove the game works after every checkpoint.
- Time the core labs with someone who did not write them; they must fit in about 80 minutes including the lab 01 demo.
