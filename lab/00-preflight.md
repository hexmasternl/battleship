# 00 - Preflight

**Time:** 10 to 30 minutes, **before** the workshop.
**Requires:** nothing but this repository.

## Goal

Arrive with a machine that runs the app, so the 1 to 2 hours in the room go to Aspire and not to installers and image pulls.

## Script or agent prompt?

Both, with the script as the source of truth and the agent prompt as a convenience on top.

- **The script is deterministic.** Every attendee runs the same checks and gets the same PASS/FAIL list, which a facilitator can read at a glance ("paste your preflight output").
- **It works without an agent.** Agent setup is part of lab 01, and some attendees will not have an AI subscription; the preflight cannot depend on either.
- **It is fast and cheap.** No tokens are spent on pulling images or restoring packages.
- **The agent prompt adds the fixing.** An agent is good at reading a failed check and proposing the fix for that machine (wrong SDK, Docker not running, Dapr not initialized), and it fits the theme of the workshop.
  It must ask before installing anything.

## What the script checks and prepares

Supplied as `lab/preflight/preflight.sh` (macOS, Linux) and `lab/preflight/preflight.ps1` (Windows).

1. **.NET SDK:** an 11.x SDK is installed.
2. **Aspire CLI:** installed and at the pinned version.
3. **`aspire doctor`:** container runtime running, Aspire orchestrator healthy, HTTPS development certificate trusted.
   The script reads `aspire doctor --format Json` instead of repeating these checks.
4. **Dapr:** the Dapr CLI is found and `dapr init` has been run (the same check the AppHost does at startup).
   Offer to run `dapr init` (or `dapr init --slim`, if verified) when missing.
5. **Node/npm:** the version the frontend requires.
6. **Images:** pre-pull every container image the labs use (RabbitMQ, Azurite, YARP, PostgreSQL, Redis), so labs 02 and 05 do not wait on the network.
7. **Restore:** `dotnet restore` for the solution and `npm ci` for the frontend.
8. **Smoke test:** start the AppHost detached, wait for the gateway, create a user and a game through the gateway, fire one shot, stop the AppHost.
9. **Summary:** one PASS/FAIL line per check, with a hint for each failure, and a short block to paste in the workshop chat.

The script never uninstalls anything, never resets Docker and never touches data outside this repository's own resources.

## Agent prompt

> Run the workshop preflight script in lab/preflight for my operating system. For every failing check, explain the cause from the output and propose the smallest fix for this machine. Ask before installing, upgrading or initializing anything. Rerun the script until every check passes, then show me the summary.

## Known catches

- `aspire doctor` warns about static copies of the Aspire skills in this repository (`.claude/skills`, `.github/skills`, `.agents/skills`), and `aspire agent init` in lab 01 offers to replace them.
  Decide on the workshop branch whether to keep them or remove them, so attendees do not have to.
- Corporate laptops may block Docker or Dapr installation; point those attendees to the devcontainer / Codespaces route.
