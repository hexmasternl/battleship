# Tasks

## 1. Bonus lab document

- [x] 1.1 Create `lab/09-bonus-spec-driven-change.md` with the lab structure: `# 09 - Bonus: implement a feature from a spec`, **Time** (45-60 minutes, stopping point after about 30), **Requires** (lab 00 preflight and the `lab-09-start` checkpoint; no other lab), `## Goal`, and a short `## What OpenSpec is` section. That section covers the change folder, proposal, design, delta specs and tasks, and why richer context beats a one-line prompt. Verify that the headings match labs 01 to 08.
- [x] 1.2 Write `## Steps`:
  - install the CLI with `npm install -g @fission-ai/openspec@latest`, and verify it with `openspec --version` and `openspec list` (shows `game-ship-sunk-notifications`), with a warning not to run `openspec init`;
  - read the change's proposal, design and the `ship-sunk-dialog` delta spec, and run `openspec instructions apply --change game-ship-sunk-notifications` to see what the agent gets;
  - apply the change with `/opsx:apply game-ship-sunk-notifications` (Claude Code) or `/opsx-apply` (GitHub Copilot), keeping the work local (no push, no pull request);
  - stop after task group 3, or continue through groups 4 to 6;
  - verify through Aspire: run the AppHost, sink a ship against the dev opponent, and find `game.ship-sunk.v1` in a trace through the Aspire MCP/CLI;
  - an optional stretch: propose a small follow-up with `/opsx:propose`.

  Verify that every command and path exists in the repository, including `.claude/commands/opsx/`, `.github/prompts/opsx-apply.prompt.md` and the change folder.
- [x] 1.3 Write `## Manual route`: without an agent, implement task 1.1 of the change by hand from the `game-play` delta spec scenarios, and run `GameFireShotTests`. Then write `## Evidence of completion`, which lists:
  - ticked tasks in the change's `tasks.md` with one commit per task in the worktree;
  - green Games tests;
  - the sunk dialog in the browser;
  - the `game.ship-sunk.v1` event in a trace;
  - nothing pushed.
- [x] 1.4 Write `## Agent prompt`. Write `## Discussion`, which compares the result with a one-line prompt, asks what the specs prevented the agent from inventing, and asks who should write the specs. Close the lab with a footer, separated by `---`, that states this is a bonus lab: spec-driven development with OpenSpec is not an Aspire feature, so the lab is outside the workshop's Aspire learning outcomes.

## 2. Lab index and facilitator notes

- [x] 2.1 In `lab/README.md`, add a **Bonus** group with a row for lab 09 to the labs table, and one sentence in `## Format` explaining that bonus labs are optional and not about Aspire. Leave the learning-outcomes table unchanged. Verify that the link resolves.
- [x] 2.2 In `lab/facilitator-notes.md`:
  - add the `lab-09-start` checkpoint, cut before `game-ship-sunk-notifications` is implemented, with the change folder intact;
  - add a baseline gate that pins the OpenSpec CLI version;
  - add a rehearsal item to apply the change from the checkpoint with both Claude Code and GitHub Copilot.

## 3. Check

- [ ] 3.1 Proofread the three files against the other labs' tone and style (one sentence per line, no new conventions), check every relative link, and run `openspec validate lab-bonus-lab-openspec-change`.
