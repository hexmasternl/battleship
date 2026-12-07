# Mastering Aspire in the Agentic Engineering Era: introduction deck

Slidev deck that opens the workshop by Eduard Keilholz and Sander Molenkamp.
It introduces Aspire, the Battleship sample and the labs in [`../lab/`](../lab/README.md), and ends on the steps to start lab 01.
Speaker notes are the HTML comments under each slide, so the script lives next to the slide it belongs to.

The workshop has a two-hour and a four-hour version.
The introduction is **30 minutes** in both, scaled to the two-hour version.

| Version | Introduction | Labs in the room |
|---|---|---|
| 2 hours | 30 min | 90 min: the core labs 01 to 03 (about 80 min) |
| 4 hours | 30 min | The core labs before the break, two or three extension labs after it |

The notes of "Core labs" and "Extension labs" have one line per version.
The four-hour version has no extra slides yet; a short recap after the break is a candidate.

## Run

Node.js 22.12 or newer.
From this directory:

```bash
npm ci
npm run dev        # http://localhost:3030, press S for presenter mode
npm run build      # static site in dist/
```

Fonts are bundled through `@fontsource`, so the deck needs no network in the room.

## Running order and rehearsal checkpoints

| Elapsed | Section | Slides | Budget |
|---|---|---|---:|
| 0:00-2:00 | Title and what you'll do today | 1-2 | 2 min |
| 2:00-5:00 | 01 Why Aspire | 3-5 | 3 min |
| 5:00-7:30 | 02 The sample: Battleship and its running parts | 6-8 | 2.5 min |
| 7:30-13:30 | 03 Fundamentals: AppHost, integrations, references and waits, service defaults | 9-13 | 6 min |
| 13:30-18:00 | Demo: run Battleship and look around | 14 | 4.5 min |
| 18:00-20:00 | Extending the AppHost, testing | 15-16 | 2 min |
| 20:00-25:30 | 04 Aspire and agents: CLI, agent setup, the loop | 17-20 | 5.5 min |
| 25:30-30:00 | 05 The labs and getting started | 21-26 | 4.5 min |

These are rehearsal budgets, not measured durations.
Every slide's notes start with a `Pacing:` line with the same times.
Record the elapsed time at the start of the demo (13:30), at the start of section 04 (20:00) and at the start of section 05 (25:30).

## Running out of time

In the two-hour version every minute over 30 comes out of lab time, and the core labs need about 80 of the remaining 90.

- **Past 18:30 after the demo:** take "Extending the AppHost" and "Testing" at one sentence each; labs 06 and 03 cover them.
- **Past 23:00 at the start of section 04:** present "The Aspire CLI" and "The loop in every lab", skip "Setting up the agent" (lab 01 walks through it).
- **Past 27:00:** press **L** to jump to the labs section, and say the feature and the core labs in one minute.

The L shortcut is defined in `setup/shortcuts.ts` and targets the slide with `routeAlias: labs`, so it keeps working when slides are added or removed.
Keep the demo: it is lab 01 shown once, and it saves questions later.

## Voice

Slide text is plain: descriptive titles and factual labels, no slogans or call-out banners.
The notes are conversational and first person, in the voice of the "Modern Aspire in Practice" talk: a concrete problem first, then the code, then what you see when it runs, with the limitations said out loud.
The notes are written as one voice; who says what is still to be divided between the two speakers.

## How the abstract is covered

| Promise | Slide | Lab |
|---|---|---|
| Build and run a distributed application with Aspire | 4-5, 10, 14 | 01 |
| Add and configure infrastructure such as databases and messaging | 8, 11 | 02, 04, 05, 08 |
| Apply orchestration patterns for reliable startup and execution | 12 | 02 |
| Extend the AppHost with custom resources and commands | 15 | 06 |
| Test your application using integration tests | 16 | 03 |
| Use the Aspire CLI and MCP server to speed up development workflows | 18-20 | every lab |

Messaging is only inspected in the core labs (slide 8, lab 01) and added in lab 08; slide 24 says so.

## Styling

The deck uses the Battleship design system ([`../docs/design-system.md`](../docs/design-system.md)).

- `styles/tokens.css` is a copy of the `:root` block in `../src/Frontend/src/styles/_tokens.scss`.
  Copy it again when the design system changes; do not edit values in the deck.
- `styles/base.css` builds the slide styles from those tokens: panels, cards and status messages follow the recipes in section 7 of the design system.
- Headings use Quantico, body text Courier Prime, and Bitcount Single appears only on the section dividers, as the design system prescribes for stage-setting text.
  Code uses JetBrains Mono with the Night Owl theme, which has the same navy background as the game.
- Glow marks something live or current (the radar, the sonar, the current step), never a resting element.

## Components

- `components/TitleSlide.vue`: the title and closing slide, laid out like the welcome page of the game.
- `components/RadarInstrument.vue`: the radar from section 9 of the design system.
- `components/SectionSlide.vue`: section divider with a sonar.
- `components/BattleshipArchitecture.vue`: the running parts of Battleship, revealed per click, with the resource names from `AppHost.cs`.
- `slide-bottom.vue`: the footer with the slide number.

## Still to do

- Set the eyebrow on the title slide to the event name if wanted.
- Divide the notes between the two speakers; the note on "Battleship" says "Eduard built this".
- Confirm the branch attendees check out and the checkpoint branch names; the closing slide and the notes of "How a lab works" have a `TODO`.
- The preflight script (`lab/preflight/`) and the checkpoint branches do not exist yet; the closing slide points at `lab/00-preflight.md`.
- Code on the slides is simplified from the repository and is not compiled.
  Re-check it against the workshop baseline, and the CLI commands on slide 18 against the pinned Aspire CLI (checked against 17.0.0).
- The lab documents still mention .NET 10 and Aspire 13.6, while `development` is on .NET 11 and Aspire 17; the slides avoid version numbers.
- Add screenshots of the resource graph and a fire-shot trace as a backup for the dashboard demo.
- Rehearse and time the deck; 30 minutes with a live demo is tight.
