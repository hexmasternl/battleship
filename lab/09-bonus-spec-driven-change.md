# 09 - Bonus: implement a feature from a spec

**Time:** 45 to 60 minutes; a natural stopping point after about 30.
**Requires:** preflight completed and the `lab-09-start` checkpoint; no other lab.

## Goal

Implement a real game feature, telling the attacker when a ship sinks, from a change that is already fully described.
Experience how a spec-driven change gives a coding agent a much richer context than a one-line prompt, and how that shows in the result.

## What OpenSpec is

This repository is planned spec-driven with [OpenSpec](https://github.com/Fission-AI/OpenSpec).
Every change lives in its own folder under `openspec/changes/<name>/` before any code is written:

- `proposal.md`: why the change is needed and what changes.
- `design.md`: how, with the decisions and the alternatives that were rejected.
- `specs/<capability>/spec.md`: delta specs, requirements with concrete scenarios that are added to or modified in the specs under `openspec/specs/`.
- `tasks.md`: small, ordered, verifiable implementation steps.

The agent implements from all of that, not from a sentence in a chat.
"Add a ship sunk notification" leaves the agent to guess who is told, when, in which order relative to the other events, and what happens on a reload.
The change [`game-ship-sunk-notifications`](../openspec/changes/game-ship-sunk-notifications/) answers every one of those questions before the first edit.

## Steps

1. Install the OpenSpec CLI: `npm install -g @fission-ai/openspec@latest`.
   Check it with `openspec --version`, then run `openspec list` from the repository root; it must show `game-ship-sunk-notifications`.
   Do **not** run `openspec init`: the repository is already set up, including the agent commands (`.claude/commands/opsx/` for Claude Code, `.github/prompts/opsx-*.prompt.md` for GitHub Copilot), and running it again can overwrite that configuration.
2. Read the change before the agent does.
   Start with [`proposal.md`](../openspec/changes/game-ship-sunk-notifications/proposal.md), then [`design.md`](../openspec/changes/game-ship-sunk-notifications/design.md) and the [`ship-sunk-dialog` delta spec](../openspec/changes/game-ship-sunk-notifications/specs/ship-sunk-dialog/spec.md).
   Run `openspec status --change game-ship-sunk-notifications` and `openspec instructions apply --change game-ship-sunk-notifications`: the second one prints exactly what the agent receives.
   Note one decision you would have gotten wrong yourself.
3. Apply the change with your agent: `/opsx:apply game-ship-sunk-notifications` in Claude Code, or `/opsx-apply game-ship-sunk-notifications` in GitHub Copilot.
   The repository's git flow makes the agent work in its own worktree under `worktrees/` and commit after every task; keep that.
   It also tells the agent to push and open a pull request at the end: tell it not to, so your work stays on your machine.
   Read the agent's plan before you let it edit.
4. Stop after task group 3 (domain, integration event, Games API) if you are short on time: the backend tests prove the agent built what the scenarios describe.
   Otherwise continue through groups 4 and 5 (frontend) and 6 (the check in the running app).
5. Verify through Aspire.
   Run the AppHost from the worktree, play against the dev opponent and sink a ship: the dialog names the ship, and the ship is drawn on the "You" board.
   Ask the agent to find the `game.ship-sunk.v1` event in a trace with the Aspire MCP tools (CLI as fallback), and check that it was published after `game.shot-fired.v1` and only to you.
6. Stretch: ask the agent for a small follow-up with `/opsx:propose` (`/opsx-propose` in Copilot), for example a "ships left" counter, and review the proposal it writes before anything is implemented.

## Manual route

Without an agent, implement task 1.1 of the change by hand.
Read the scenarios in the [`game-play` delta spec](../openspec/changes/game-ship-sunk-notifications/specs/game-play/spec.md), add the test cases the task lists to `GameFireShotTests`, and make `Game.FireShot` return the sunk ship.
Run the Games tests with `dotnet test src/Games/HexMaster.Battleship.Games.Tests` and tick the task in the change's `tasks.md`.

## Evidence of completion

- The completed tasks are ticked in the change's `tasks.md`, with one commit per task in the change worktree.
- The Games tests pass.
- Sinking a ship in the browser opens the dialog that names it (when you completed the frontend groups).
- A trace shows `game.ship-sunk.v1` after `game.shot-fired.v1`, addressed to the attacker only.
- Nothing was pushed and no pull request was opened.

## Agent prompt

> Apply the OpenSpec change game-ship-sunk-notifications. Follow the repository's git flow with a worktree and one commit per task, but do not push and do not open a pull request. Before each task group, tell me which requirements and scenarios it covers. After task group 3, stop and show me the test results before you continue.

## Discussion

Compare the result with what you would have gotten from "add a ship sunk notification" in one prompt.
What did the specs keep the agent from inventing: the audience of the event, its order, the reload behaviour, the dialog order on the winning shot?
Who should write the proposal and the specs in your team, and when is a change too small to deserve one?

---

*This is a bonus lab.
Spec-driven development with OpenSpec is not an Aspire feature, so this lab is not part of the Aspire learning outcomes of the workshop.
Aspire only shows up in the verification step; do it when you have time left, or at home.*
