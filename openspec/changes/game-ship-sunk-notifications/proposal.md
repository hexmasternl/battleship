# Proposal

## Why

In the board game, the defending player calls out "hit" or "miss" after every shot, and also calls out when a ship is sunk, that is when every cell of a ship has been hit. The digital game reports hits and misses but never tells the attacker that a ship went down or which one, so the attacker has to work it out from the hit pattern. The fleet visuals now in the frontend (`public/ships/`) include a sinking animation and top views for every ship, which makes this the right moment to add the call-out.

## What Changes

- The Games service detects that a shot hit the last un-hit cell of a ship, and that ship is sunk.
- The shot response gains `sunkShip`, so the shooter learns of the sinking from the response even before the event arrives.
- A new integration event, `game.ship-sunk.v1`, is published to the **attacking player only**. It names the ship kind and, because every cell of that ship is now known to the attacker, its position (origin and orientation). It is published after `game.shot-fired.v1` and before `game.turn-changed.v1` or `game.ended.v1`.
- The game view gains `opponent.sunkShips`: the opponent's ships that the caller has sunk, with kind and position. The rule that the view never reveals the opponent's ships is relaxed for fully hit ships only. An opponent ship with even one un-hit cell stays hidden in every game state.
- The game page opens a modal dialog when its shot response or the sunk event for its game reports a sunk ship, once per ship. The dialog says that the ship was sunk, names it, and plays the ship's sinking animation.
- The target board on the game page (the "You" tab, which shows the opponent's waters) draws every sunk ship with its top-view drawing, both live after the event and after a reload. The hit markers stay on top of it.
- On the shot that sinks the last ship, the sunk dialog comes first. The result dialog opens after the sunk dialog is closed.
- The design-system spec lists the fleet by the game's ship kinds (Cruiser 3, Destroyer 2 replace Destroyer 3, Patrol Boat 2) and covers the fleet visuals. The documents themselves were already updated with the visuals.

## Capabilities

### New Capabilities
- `ship-sunk-dialog`: the dialog the game page shows the attacker when one of the opponent's ships sinks. Covers when it opens, its message and animation, closing it, reduced motion, and its order relative to the result dialog.

### Modified Capabilities
- `game-play`: a sinking shot is announced to the shooter, between the shot fired event and the next event.
- `game-ending`: on the winning shot, the ship sunk event comes between the shot fired and game ended events.
- `integration-events`: the catalog gains `game.ship-sunk.v1`, and its payload is defined.
- `game-view`: the "never the opponent's ships" rule now hides only ships with an un-hit cell, and the view adds `opponent.sunkShips`.
- `game-play-page`: the "You" tab no longer hides every opponent ship: it draws the sunk ones, live and after a reload.
- `design-system`: the fleet's names and lengths now match the game, and the fleet visuals are specified.

## Impact

- **Games service.**
  - Domain: `Game.FireShot` and `ShotOutcome` report the sunk ship.
  - Shot handler: publishes the new event.
  - `GameView` / `OpponentView` and `GameViewMapper`: carry the sunk ships.
  - Telemetry tags and domain and handler tests.
- **Shared integration events.** A new `GameShipSunkEvent` in `IntegrationEventCatalog`, plus its README entry.
- **Events service.** No change; it routes by target and does not read payloads.
- **Frontend.**
  - `REALTIME_EVENT_TYPES` gains the new type, otherwise `EventSource` drops it.
  - Game page store, target grid and the new sunk dialog component.
  - Order of the result dialog after the sunk dialog.
  - Test fakes.
  - Uses the SVGs under `public/ships/top` and `public/ships/sink`.
- **DevBot.** Unaffected. It may ignore the new event and field.
- **Merged change `doubleclick-to-shoot`.** It touched `game-page.store.ts` and the target grid as well. It is merged into `development`, so this change builds on top of it; a double-clicked shot reports a sunk ship exactly like a confirmed one.
