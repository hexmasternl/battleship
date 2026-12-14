# Facilitator preparation

## Easy start

Attendees have 1 to 2 hours, so setup must not eat the session.

- Publish the **[preflight](00-preflight.md)** (script plus optional agent prompt) and ask attendees to run it before arrival and paste the summary.
  Commands: `bash lab/preflight/preflight.sh` on macOS/Linux, or `& .\lab\preflight\preflight.ps1` on Windows.
  A summary with SKIP is incomplete; `--check-only` / `-CheckOnly` deliberately omits preparation and smoke testing.
- Offer the **devcontainer** for a consistent tool setup; local use still requires host Docker running, Git and VS Code with the Dev Containers extension.
  Verify any remote Codespaces fallback separately, including Docker-in-Docker and `dapr init`.
- Provide **checkpoint branches** (`lab-02-start`, `lab-03-start`, ...) so attendees can skip a lab or recover from a broken state.
- Keep the earlier game demo; do not repeat lab 01 during the introduction.
  Reserve minutes 25 to 30 for a short setup demo: open the cloned repository in VS Code, run **Dev Containers: Reopen in Container**, then execute `bash lab/preflight/preflight.sh` from `/workspaces/battleship` in the container terminal.
  Use a warm container and cached packages/images; neither a first container build nor the full preflight is guaranteed to finish within the demo budget.
  Keep an earlier full summary available, clearly labelled as earlier output if the live command is still running.
  Attendees then repeat the setup, finish preflight with all PASS and no SKIP, and do the app/dashboard/game inspection themselves in lab 01.

## Baseline gates

- Select and record a known-good starting commit.
- Keep the Aspire CLI, SDK, hosting, client and testing packages aligned to 17.0.1; preflight checks the SDK/config agreement and uses this intentionally shared release for its CLI requirement.
  The devcontainer disables the feature's floating CLI installer and installs/verifies the configured release during post-create.
  Rebuild with the container-wide `SSL_CERT_DIR` and certutil tooling; certificate warnings are blockers even when doctor's failed count is zero.
  Startup runs `aspire certs trust --non-interactive` to refresh container trust; preflight still checks partial-trust warnings, and host browser trust is separate.
  Static Aspire skill-copy warnings are expected and do not require removing repository skills.
  Check every command in the labs (`aspire agent init`, `aspire start --isolated`, `aspire add`, `aspire otel ...`) against the pinned CLI.
- Check whether `dapr init --slim` is enough for this baseline; it avoids extra containers.
- Verify a connected trace for a fire-shot request through the Dapr hop to the Events API (lab 01 relies on it).
- Pin PostgreSQL and Redis in the checkpoint AppHost models; preflight inspects the actual run-mode model and pulls them only when present.
- Verify `DistributedApplicationTestingBuilder` starts the AppHost with Dapr sidecars, and that tests do not reuse the persistent Azurite instance.
- Verify the pinned Aspire MCP server can run resource commands (lab 06); otherwise use the CLI route.
- Pin the OpenSpec CLI version for extension lab 09 (the repository's agent commands were generated with 2.2.0), and check `openspec list` and `openspec instructions apply` against it.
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
- **Lab 09 checkpoint** `lab-09-start`: cut from `development` before the `game-ship-sunk-notifications` change is implemented, with its change folder under `openspec/changes/` intact and no ticked tasks.
  Once that change is merged and archived, the lab only works from this branch.
- Solution checkpoints after every lab and a short recovery guide.

Lab-specific assets stay under `lab/` and are implemented directly without OpenSpec.
Lab 09 teaches the application's existing OpenSpec workflow and uses Aspire for verification.

## Teaching rhythm

The introduction presents three levels: guided core labs 01 to 03, extensions 04 to 09 and unguided ideas from `lab/backlog.md`.
Extensions start from their own checkpoints and prerequisites, not from the previous extension's changes.
Player stats provides the context for labs 02 and 03, not every lab.
The ship-sunk notification outline and linked OpenSpec change already exist for lab 09; verify its `lab-09-start` checkpoint before presenting it as runnable.

Every lab uses **inspect, propose, implement, verify** with the agent.
Attendees must still be able to explain references, waits and health themselves, and challenge an agent claim without evidence.
If someone is debugging SQL, seeding, the frontend or Dapr, hand them the checkpoint and move on.

## Rehearsal checklist

- Run every lab from its checkpoint on a clean machine, on macOS (arm64) and Windows, once agent-first and once manually.
- Prove the game works after every checkpoint.
- Apply `game-ship-sunk-notifications` from `lab-09-start` once with Claude Code (`/opsx:apply`) and once with GitHub Copilot (`/opsx-apply`), and check that the agent pushes nothing when the lab's prompt tells it not to.
- Rehearse the introduction to 30 minutes, including the final setup demo and excluding any repeat of the earlier game demo.
- Time the core labs with someone who did not write them; they must fit in about 80 minutes including attendees' lab 01 inspection.
