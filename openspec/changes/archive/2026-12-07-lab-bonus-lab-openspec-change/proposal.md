# Proposal

## Why

The workshop labs teach Aspire, but the repository itself is built spec-driven with OpenSpec, and attendees never see that. A ready-to-apply change, `game-ship-sunk-notifications`, already describes a real game feature (the attacker is told when a ship sinks) across proposal, design, delta specs and tasks. That makes it a good exercise to show how a well-described change gives a coding agent far richer context than a one-line prompt. It is not about Aspire, so it is offered as a bonus lab, after the Aspire labs.

## What Changes

- New lab `lab/09-bonus-spec-driven-change.md`, written in the same structure as labs 01 to 08: title, time and requirements, Goal, Steps, Evidence of completion, Agent prompt, Discussion. It adds:
  - a short "What OpenSpec is" section;
  - a manual route for attendees without an agent: read the artifacts and implement a few tasks by hand;
  - a footer stating that this is a **bonus lab**: spec-driven development is not an Aspire feature, so the lab sits outside the Aspire learning outcomes.
- In the lab attendees:
  1. install the OpenSpec CLI (`npm install -g @fission-ai/openspec@latest`) and check it with `openspec --version` and `openspec list`;
  2. read the `game-ship-sunk-notifications` artifacts and look at what the agent will get;
  3. implement the change with the apply command (`/opsx:apply` in Claude Code, `/opsx-apply` in GitHub Copilot);
  4. verify the feature in the running app through Aspire: the sunk dialog, and the `game.ship-sunk.v1` event in a trace.
- `lab/README.md` gets a **Bonus** row in the labs table and one line in the format section that explains bonus labs.
- `lab/facilitator-notes.md` gets the checkpoint for this lab: a branch on which `game-ship-sunk-notifications` is proposed but not implemented. The lab must keep working after the feature is merged into the game.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
None. The change only adds workshop documentation and changes no system behavior, so it sets `skip_specs: true`. The feature that attendees implement is specified by `game-ship-sunk-notifications`, not by this change.

## Impact

- **Docs only:** `lab/09-bonus-spec-driven-change.md` (new), `lab/README.md`, `lab/facilitator-notes.md`.
- **No code, API, gateway or infrastructure changes.**
- **Dependency for attendees:** the OpenSpec CLI (Node/npm, already required by the frontend preflight).
- **Coupling with `game-ship-sunk-notifications`:** once that change is applied and archived in this repository, the lab needs a frozen checkpoint branch (`lab-09-start`). The facilitator notes record this.
- **Coupling with the git flow:** the repository's apply guidance tells the agent to use a worktree, push, and open a pull request. The lab tells attendees how to keep that local.
