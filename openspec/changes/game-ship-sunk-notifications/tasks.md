# Tasks

## 1. Domain: decide when a ship sinks

- [ ] 1.1 In `Game.FireShot`, find the ship that covers a hit cell and return it as `ShotOutcome.SunkShip` when every one of its cells is among the shooter's hits (`null` otherwise). Verify with new cases in `GameFireShotTests`: last cell of a ship → that ship, earlier hit → `null`, miss → `null`, winning shot → the last ship and `GameCompleted` true.
- [ ] 1.2 Add a domain query for the ships of a player that an opponent has sunk, ordered by the shot that sank each ship. Verify with unit tests: none sunk, one sunk, two sunk in reverse placement order, and a ship one hit short not listed.

## 2. Integration event

- [ ] 2.1 Add `GameShipSunkEvent` (`game.ship-sunk.v1`: `gameId`, `gameCode`, `playerId`, `kind`, `column`, `row`, `orientation`, with kind and orientation as the game view's lower-case strings) to `IntegrationEventCatalog` and document it in the IntegrationEvents `README.md`. Verify the catalog tests list the new type and a serialization test checks the camelCase payload.

## 3. Games API: response, announcement, view

- [ ] 3.1 Add the optional `SunkShip` (`ShipView?`) to `FireShotResponse` and fill it in `FireShotCommandHandler`. Add a telemetry tag for the sunk kind. Verify with `FireShotCommandHandlerTests`: a sinking shot returns the ship, any other shot returns `null`.
- [ ] 3.2 In `AnnounceAsync`, publish `game.ship-sunk.v1` with `EventAudience.Users(shooter)` between the shot fired send and the turn changed or game ended send, through `TrySendAsync`. Verify with handler tests: the event order on a sinking shot, on the winning shot (shot fired → ship sunk → game ended), no event on a plain hit, the defender not among the targets, and a failed sunk send still followed by the turn change.
- [ ] 3.3 Add `SunkShips` to `OpponentView` and fill it in `GameViewMapper` from the query of 1.2. Verify with `GetGameQueryHandlerTests` / mapper tests that a sunk ship appears for the attacker only, and that a ship one hit short is absent from the serialized JSON body.
- [ ] 3.4 Run `dotnet build src/Battleship.slnx` and `dotnet test` for the Games and IntegrationEvents test projects; all green. Check the DevBot still builds against the changed response.

## 4. Frontend: data and store

- [ ] 4.1 Add `sunkShip` to the shot response type, `sunkShips` to the opponent view type, a `ShipSunkEvent` payload type, the ship display-name map, and `game.ship-sunk.v1` to `REALTIME_EVENT_TYPES`. Update `fake-games-api.ts`, `fake-events.ts` and `game-views.ts` to match. Verify with `ng test` for the events and games API specs.
- [ ] 4.2 Add `sunkShips` and `sunkQueue` to `GamePageState` with a pure `shipSunk` reducer (dedupe by kind, enqueue only when newly added and announced). Wire it from `shotRecorded` and from the routed event (filtered by game code), and replace `sunkShips` on every game load without touching the queue. Do not change `fireAtTarget`'s guards. Verify with `game-page.store.spec.ts`: response and event in either order → one queue entry; replayed event → none; other game → none; reload → ships drawn, empty queue.

## 5. Frontend: board and dialogs

- [ ] 5.1 Give `target-grid` a `sunkShips` input and an overlay layer that draws `ships/top/{kind}[-v].svg` over the ship's cells, under the shot markers. Give the ship's cells the design system's sunk treatment and an accessible label naming the sunk ship. Pass the store's ships in from `game-play-phase`. Verify with `target-grid.spec.ts`: the image source and span for a horizontal and a vertical ship, no ship drawn for unsunk hits, and the cell label "F3, hit, cruiser sunk".
- [ ] 5.2 Create `ShipSunkDialog` and `openShipSunkDialog`, following `GameResultDialog`: heading and message naming the ship, `ships/sink/{kind}.svg?run=<timestamp>` with an alt text naming the ship, a close button with initial focus, and Escape to close. Verify with a component spec: the content for each kind, the image source changes on every open, and both ways to close.
- [ ] 5.3 In `game-page.ts`, add an effect that opens the dialog for the head of `sunkQueue` when no sunk dialog is open, and shifts the queue on close. Make the result dialog effect wait until the queue is empty and no sunk dialog is open, while the ended view still switches at once. Verify with `game-page` specs: two queued sinkings show one after the other; on the winning shot the sunk dialog opens first and the result dialog follows its close; a completed game loaded fresh shows only the result dialog.
- [ ] 5.4 Update the help text in `welcome/info-section.html` so the "Sunk" legend says the ship is revealed and a dialog announces it. Verify the help/welcome specs pass.
- [ ] 5.5 Run the full frontend suite (`ng test`) and `ng build`; both green.

## 6. Integration check

- [ ] 6.1 Run the AppHost, play a game against the dev opponent, and sink a ship. The dialog names it and animates, the ship is drawn on the "You" board, a reload keeps it drawn without a dialog, and on the last ship the sunk dialog precedes the result dialog. Check the reduced-motion still frame in DevTools emulation. Record the result in the pull request's verification section.
