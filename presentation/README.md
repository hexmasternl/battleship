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

| Order | Content | Rehearsal checkpoint |
|---|---|---|
| Opening | Hands-on Aspire outcomes, Admitto and today's Battleship project | Keep the product introductions brief; replace the Admitto screenshot TODO before presenting |
| 01 Why Aspire | Running parts and what Aspire provides | Connect each benefit to the application attendees will run |
| 02 The sample | Architecture and Dapr | Distinguish runtime messaging from Aspire's orchestration and observability |
| 03 Fundamentals | AppHost, integrations, references and waits, service defaults, custom commands and tests | Show the concepts, not another application walkthrough |
| 04 Aspire and agents | CLI and agent setup | Leave detailed setup and request inspection to lab 01 |
| 05 The labs | Guided core labs 01-03, extensions 04-09 and unguided challenges | Make the three levels clear; each extension uses its own checkpoint |
| Getting started | VS Code dev-container and full preflight demo, then attendee setup | Reserve 25:00-30:00; finish the introduction within 30 minutes |

These are rehearsal budgets, not measured durations.
The deck has 25 slides; slide 02 summarises run/inspect, extend and verify, and slide 25 is the final setup demo.
Use the `Pacing:` lines in the slide notes for the detailed rehearsal timings.
Record the elapsed time at the start of sections 04 and 05 and at the final setup demo.

## Running out of time

In the two-hour version every minute over 30 comes out of lab time, and the core labs need about 80 of the remaining 90.

- **Behind schedule in fundamentals:** take "Extending the AppHost" and "Testing" at one sentence each; labs 06 and 03 cover them.
- **Behind schedule in section 04:** present "The Aspire CLI" briefly and leave agent setup to lab 01.
- **Approaching 30 minutes:** press **L** to jump to the labs section, explain the three levels briefly and show the setup handoff.

The L shortcut is defined in `setup/shortcuts.ts` and targets the slide with `routeAlias: labs`, so it keeps working when slides are added or removed.
Do not repeat the earlier application demo.
Lab 01 lets attendees run the game and inspect the dashboard themselves.
For the final setup demo, have a dev container ready and images cached; show how to reopen it and run the full preflight without waiting through a first build on stage.

## Voice

Slide text is plain: descriptive titles and factual labels, no slogans or call-out banners.
The notes are conversational and first person, in the voice of the "Modern Aspire in Practice" talk: a concrete problem first, then the code, then what you see when it runs, with the limitations said out loud.
The notes are written as one voice; who says what is still to be divided between the two speakers.

## How the abstract is covered

| Promise | Slide | Lab |
|---|---|---|
| Build and run a distributed application with Aspire | What Aspire gives you; The AppHost describes the application | 01 |
| Add and configure infrastructure such as databases and messaging | Battleship architecture; Dapr; Hosting and client integrations | 02, 04, 05, 08 |
| Apply orchestration patterns for reliable startup and execution | References and waits | 02 |
| Extend the AppHost with custom resources and commands | Extending the AppHost | 06 |
| Test your application using integration tests | Testing the composed application | 03 |
| Use the Aspire CLI and MCP server to speed up development workflows | The Aspire CLI; Setting up the agent | every lab |

Messaging is inspected in core lab 01; extension lab 08 moves stats recording through messaging.
Extension lab 09 adds ship-sunk player notifications through an OpenSpec change and uses Aspire to verify the running result.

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
- Divide the notes between the two speakers.
- Confirm the branch attendees check out and every lab's checkpoint branch; the closing slide has a `TODO`.
- Replace the Admitto screenshot placeholder.
- Verify lab 09's linked OpenSpec change and checkpoint before presenting the ship-sunk notification exercise.
- The preflight scripts exist in `lab/preflight/`; verify the attendee checkpoint branches separately.
- Code on the slides is simplified from the repository and is not compiled.
  Re-check it and the CLI examples against the workshop baseline and its pinned Aspire CLI.
- Rehearse and time the deck, including the final dev-container and preflight demo.
