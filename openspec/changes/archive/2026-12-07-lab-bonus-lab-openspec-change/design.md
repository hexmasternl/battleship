# Design

## Context

The labs live in `lab/` (the request says "labs folder"; the existing folder is `lab/`). Each lab is one Markdown file, numbered `00` to `08`, with the same parts: a title `# NN - Title`, **Time** and **Requires** lines, then `## Goal`, `## Steps`, `## Evidence of completion`, `## Agent prompt` and `## Discussion`. Labs 02 and 08 add sections where needed, such as `## Open decision`. No lab has a footer yet. `lab/README.md` lists the labs in a table grouped into **Core** and **Extensions**, and maps them to the Aspire learning outcomes.

The feature to implement, `game-ship-sunk-notifications`, is a complete OpenSpec change on `development`. It has 15 tasks and covers the domain, the integration event, the Games API, the frontend store, the board and the dialogs, and a final check in the AppHost. The apply guidance in `openspec/config.yaml` sends the agent through the `openspec-git-flow` skill: a worktree under `worktrees/`, a commit per task, a push, and a pull request into `development`.

## Goals / Non-Goals

**Goals:**
- An attendee goes from "never heard of OpenSpec" to a working sunk-ship dialog by applying an existing change. Along the way they see why the result is better than prompting the agent with "add a ship sunk notification".
- The lab reads like the other labs, so it needs no new conventions.
- The lab keeps working after `game-ship-sunk-notifications` has been implemented in this repository.

**Non-Goals:**
- Teaching attendees to write their own proposal. That is mentioned as a stretch step only.
- Changing the deck (`lab/deck/`); a slide can follow later.
- Changing the OpenSpec configuration, the git flow skill or the ship-sunk change itself.

## Decisions

### File name `lab/09-bonus-spec-driven-change.md`
The number keeps the file in order after lab 08, and `bonus` in the name makes the status visible in a folder listing. We considered an unnumbered `bonus-openspec.md`, but it would sort before `dev-container.md` and break the numbered flow.

### Bonus status in three places
- **README:** a separate **Bonus** group in the labs table.
- **Learning outcomes:** no row in the learning-outcomes table, because the lab adds no Aspire outcome.
- **Footer:** the lab ends with a footer separated by a horizontal rule: "*This is a bonus lab. Spec-driven development with OpenSpec is not an Aspire feature, so this lab is not part of the Aspire learning outcomes of the workshop. ...*" The request asks for the footer explicitly. The README group alone would not show the bonus status to someone who opens the file directly.

### Aspire still verifies the result
The final steps use Aspire, so the lab stays connected to the workshop. The attendee runs the AppHost and plays against the dev opponent. They then ask the agent, through the Aspire MCP/CLI, to find `game.ship-sunk.v1` in the traces and logs. This matches task 6.1 of the ship-sunk change.

### Install with npm, verify with the CLI
The lab installs the CLI with `npm install -g @fission-ai/openspec@latest`. Node/npm is already a preflight requirement. The lab checks the install with `openspec --version` and `openspec list`; the list must show `game-ship-sunk-notifications`. The repository already contains the generated slash commands and skills for both agents:
- **Claude Code:** `.claude/commands/opsx/`, `.claude/skills/openspec-*`;
- **GitHub Copilot:** `.github/prompts/opsx-*.prompt.md`.

Attendees therefore do **not** run `openspec init`. The lab says so explicitly, because running it again could overwrite the tailored configuration.

### "Apply" means the agent command
The OpenSpec CLI reports status and instructions; the agent does the implementation. The lab names the commands per agent:
- **Claude Code:** `/opsx:apply game-ship-sunk-notifications`;
- **GitHub Copilot in VS Code:** `/opsx-apply`.

It explains that `openspec instructions apply --change game-ship-sunk-notifications` is what the agent reads, and lets the attendee run it once to see that context.

### Keep the attendee's work local
The apply guidance pushes and opens a pull request. An attendee working on a clone of the upstream repository must not do that. The lab tells attendees to say in the apply prompt: "follow the git flow but do not push or open a pull request". The worktree and the commit per task stay, because they show the spec-driven rhythm. We considered telling attendees to edit `config.yaml`, but that teaches them to bend the tool instead of directing the agent.

### Frozen starting point: `lab-09-start`
The lab needs the change proposed but not implemented. As long as the change is unapplied on `development`, the lab works from there. After the change is merged and archived, it does not. The facilitator notes therefore require a checkpoint branch `lab-09-start` cut from the commit before the implementation PR is merged, with the change directory intact. The lab's **Requires** line points to it. This follows the existing checkpoint convention (`lab-02-start`, ...).

### Time and scope
The change has 15 tasks across the backend and the frontend. Running the whole apply with an agent takes about 45 to 60 minutes. The lab therefore offers two stopping points:
- **Core of the lab:** groups 1 to 3 (domain, event, API). These prove that the agent works from the tasks and the specs, and they take about 20 to 30 minutes.
- **Full feature:** the frontend groups 4 and 5 and the play-through in group 6.

The manual route implements task 1.1 by hand from the delta spec scenarios.

## Risks / Trade-offs

- **[Risk] The CLI version drifts from the version that generated the repository's commands.** → Mitigation: name the CLI version this repository was set up with (2.2.0 at the time of writing) in the lab and the facilitator notes; `openspec --version` is the check step.
- **[Risk] The ship-sunk change is edited or archived and the lab silently changes.** → Mitigation: the `lab-09-start` checkpoint, and a rehearsal item in the facilitator notes.
- **[Risk] The agent pushes or opens a PR anyway.** → Mitigation: the instruction in the agent prompt, and a discussion point on reading the agent's plan before approving.
- **[Trade-off] A long lab for a bonus.** → Mitigation: the stopping point after group 3.

## Open Questions

- Whether to pin 2.2.0 or the latest OpenSpec CLI on workshop day. The answer is filled in when the baseline gates are run (facilitator notes) and does not change the lab's structure.
