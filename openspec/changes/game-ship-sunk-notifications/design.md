# Design

## Context

See `proposal.md` for the motivation and `specs/` for the behaviour. The relevant code today:

- **Backend shot.**
  - `Game.FireShot` (`Games/DomainModels/Game.cs`) judges a hit by testing the cell against every cell of the opponent's ships, and ends the game when `IsFleetSunk` finds every ship cell hit.
  - It returns `ShotOutcome(At, Hit, GameCompleted)`. Nothing records which ship was hit, and nothing has a per-ship "sunk" notion.
  - `FireShotCommandHandler` maps the outcome onto `FireShotResponse(Column, Row, Hit, State)`. Its `AnnounceAsync` publishes `game.shot-fired.v1`, then `game.turn-changed.v1` or `game.ended.v1`, every send to `EventAudience.Game([p1, p2])`. Each send goes through `TrySendAsync`, which logs a failure and does not throw.
- **Game view.** `GameViewMapper` is the single producer of `GameView`. `OpponentView` deliberately has no ships.
- **Events.** The Events service routes envelopes by target kind and ids without reading the payload, so an attacker-only event is `EventAudience.Users(shooter)` with no change there.
- **Frontend.**
  - `REALTIME_EVENT_TYPES` lists the event names the `EventSource` subscribes to. A missing name is dropped silently.
  - `GamePageStore` applies shots through pure reducers, filters events by `payload.gameCode`, and reloads the game after a reconnect.
  - The result dialog is opened by an effect in `game-page.ts`, at most once per page.
  - `target-grid` has no ship layer; `fleet-grid` draws the player's own ships under the shot markers.
  - The SVGs are served from `/ships/{top,side,sink}/<kind>[-v].svg`. `<kind>` equals the lower-case `ShipKind`.

## Goals / Non-Goals

**Goals:**
- One domain decision for "this shot sank that ship", reused by the response, the event and the view.
- The sunk ship's position is revealed only to the player who hit all of its cells.
- Exactly one dialog per sunk ship, however it is reported, and always before the result dialog.

**Non-Goals:**
- No notification or dialog for the defender, and no sunk styling on the defender's own ("Opponent" tab) board. The defender sees the hits on their own ships already.
- No top-view drawings for the player's own fleet or on the placement screen. The bars stay until a separate change replaces them.
- No side-profile use, and no fleet status panel that counts the ships still afloat.
- The DevBot does not react to the new event or field.

## Decisions

### 1. Sinking is decided in the domain, from ships and shots

`Game.FireShot` finds the ship that covers the hit cell. After recording the shot, it checks whether every cell of that ship is among the shooter's hits. `ShotOutcome` gains `Ship? SunkShip`, the opponent's ship placement or `null`. `IsFleetSunk` stays as is.

Nothing new is stored: a ship is sunk exactly when all its cells are hit, so the state can always be derived. The view uses the same derivation, through a small domain query, `Player.SunkShipsBy(shooter)` or similar, ordered by the index of the shot that sank each ship.

*Alternatives:*
- A `Sunk` flag on the stored ship: redundant state that can disagree with the shots, and it needs a storage migration.
- Deriving sinking in the handler: the rule belongs to the aggregate, next to `IsFleetSunk`.

### 2. A separate attacker-only event, not a field on shot-fired

`game.ship-sunk.v1` (`GameShipSunkEvent(GameId, GameCode, PlayerId, Kind, Column, Row, Orientation)`) is sent with `EventAudience.Users(shooter)`. It is sent after the shot fired send and before the turn changed or game ended send, through the same `TrySendAsync`.

- `kind` and `orientation` use the same lower-case strings as the game view, so the frontend reuses its ship type.
- It carries the position, not just the kind. Every cell of the ship is already known to the attacker, so this reveals nothing new, and it lets the page draw the ship without a reload.

*Alternatives:*
- Add `sunkKind` to `game.shot-fired.v1`: that event goes to both players, it would change a published payload's meaning for the defender, and the user asked for a notification to the attacker.
- A kind-only event plus a reload of the game: an extra request and a visible delay before the ship is drawn.

### 3. The shot response also carries `sunkShip`

`FireShotResponse` gains an optional `SunkShip` (`ShipView?`). This is an additive field, so existing clients are unaffected.

The reason is ordering. The HTTP response returns before the event has travelled Dapr → Events → SSE. Without the field, the winning shot's `state: Completed` would open the result dialog before the page knows a ship sank, and the sunk dialog would arrive late or behind it. With the field, the page knows about the sinking from the response alone, which also covers a disconnected stream.

The SSE event remains the notification the specs require. It covers a second tab and any client that does not read the response.

*Alternative:* hold the result dialog for a grace period while waiting for the event. Rejected because it is timing-dependent and fails when the stream is down.

### 4. The view gains `opponent.sunkShips`

`OpponentView` gets `SunkShips` (`IReadOnlyList<ShipView>`), filled by `GameViewMapper` from the domain query in decision 1. The mapper stays the only producer, so the no-leak rule now reads "no opponent ship with an un-hit cell" in one place.

A mapper test asserts that a ship one hit short of sunk is absent from the serialized body.

### 5. Frontend state: a sunk-ship list and a dialog queue in the page store

`GamePageState` gains:
- `sunkShips: ShipView[]`, for the board;
- `sunkQueue: ShipKind[]`, for dialogs still to show.

Both the response handling (`shotRecorded`) and the event handling call one pure reducer, `shipSunk(state, ship, { announce })`:
- It adds the ship to `sunkShips` unless a ship of that kind is already there. A kind sinks at most once per game, so the kind is the dedupe key.
- Only when it was added and `announce` is true does it push the kind onto `sunkQueue`.
- Loading or reloading the game replaces `sunkShips` from `opponent.sunkShips` and never touches the queue, so a reload opens no dialog.

A page-level effect opens `ShipSunkDialog` for the head of the queue when no sunk dialog is open, and shifts the queue when it closes.

The existing result dialog effect gains one extra guard: it waits until the queue is empty and no sunk dialog is open. The ended view itself (read-only boards) still switches at once.

`game.ship-sunk.v1` is added to `REALTIME_EVENT_TYPES`, and to the store's routing with the same `isEventFor` game code filter.

### 6. Drawing sunk ships on the target grid

`target-grid` gets a `sunkShips` input and an overlay layer, the same technique `fleet-grid` uses:
- one positioned element per ship, spanning its cells;
- inside it, `<img src="ships/top/{kind}{-v}.svg" alt="">`;
- below the shot markers, which keep their z-index.

The cells of a sunk ship get the `is-sunk` treatment from the design system: the hit cross plus the hatch, over the drawing. Their accessible label becomes "F3, hit, cruiser sunk". The image is decorative (`alt=""`) because the cells carry the meaning.

Paths are relative to `<base href="/">`, so they resolve under any deployment root.

### 7. The dialog

`ShipSunkDialog` follows `GameResultDialog`:
- standalone, `MAT_DIALOG_DATA` holding the kind, a close button with `cdkFocusInitial`, Escape closes it;
- an opener helper, `openShipSunkDialog(dialog, kind)`, returns `afterClosed()`.

It shows `<img src="ships/sink/{kind}.svg?run={timestamp}" alt="{Name} sinking">`. The query string forces the SVG to load fresh, so its play-once animation starts from the beginning every time the dialog opens.

Reduced motion needs no code. Each sink SVG carries its own `prefers-reduced-motion` rule that shows a still frame, and browsers evaluate media queries inside SVG images.

The display names (Carrier, Battleship, Cruiser, Submarine, Destroyer) live in one map next to the frontend ship type, which `ship-list` can share.

## Risks / Trade-offs

- **Shared files with the merged double-click shot.** `doubleclick-to-shoot` (PR #97, on `development`) added `fireAt(cell)` to `game-page.store.ts` and a `cellFired` output on `target-grid`. → Both shot paths end in `fireAtTarget` and `shotRecorded`, so a sunk ship reported by the response is handled the same way for a confirmed shot and a double-click. Keep this change's store edits in new reducers and the event route, and leave the firing guards unchanged. The target grid's new ship layer must not intercept the double-click on hit cells (`pointer-events: none` on the layer).
- **A replayed event after the reconnect reload.** → The kind-based dedupe makes it a no-op, so it opens no dialog.
- **`<img>` SVGs use fallback colours, not live tokens.** The fallbacks equal the token values today; a theme change would need the files regenerated. → Accepted: the design system documents this.
- **Large sink SVGs (36–59 KB).** → Loaded only when a dialog opens; the top views (6–12 KB) are cached after the first draw.
- **The result dialog now waits on a user action.** → Only when a ship sank on the winning shot, which is always the case on a win. The ended view switches at once, so the board is never live behind the sunk dialog.

## Migration Plan

All changes are additive: a new event type, an optional response field, and a new view field. Deploy the Games service and the frontend together, as usual. An older frontend ignores the new field and event, and the Events service needs no deployment. Rollback is a redeploy of the previous images; no stored data changes.
