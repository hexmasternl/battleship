# Design

## Context

The "You" board is the presentational `TargetGrid`: every cell is a `<button>` whose `(click)` emits `cellSelected` when the cell is selectable. `GamePlayPhase` hands that to `GamePageStore.selectTarget`, and an effect opens the confirm snackbar (`ShotConfirmSnackbar`) whenever the store has a target. "Shoot" calls `GamePageStore.fireAtTarget()`, which fires at the stored target, guards against a second request while one is in flight (`canFire` plus `shotSent`), and clears the target once the shot is recorded, which closes the snackbar.

A browser double-click always arrives as `click`, `click`, `dblclick`. So by the time `dblclick` fires, the cell is already the target and the snackbar is open.

## Goals / Non-Goals

**Goals:**
- Fire at a cell with one double-click, reusing the store's single-request guard and error handling.
- Keep `TargetGrid` presentational and the store the only owner of shot state.

**Non-Goals:**
- A keyboard shortcut for firing directly (Enter/Space keep selecting; the snackbar's "Shoot" stays the keyboard path).
- A custom touch gesture recogniser. Double-tap works where the mobile browser emits `dblclick`; it is not emulated.
- Removing or making optional the confirm snackbar.

## Decisions

- **`TargetGrid` emits a new `cellFired` output on `(dblclick)`**, only when the cell is selectable, mirroring `select()`. Alternative: let the parent detect two `cellSelected` events on the same cell in quick succession. Rejected: it re-implements the browser's double-click timing and would also fire on two deliberate slow clicks.
- **The store gets `fireAt(cell)`**: set the target to `cell` (via the existing `targetSelected` transition) and then run `fireAtTarget()`. This keeps one code path for sending, the in-flight guard and the `409`/network handling. It also makes the "double-click on another cell than the target" case correct, since the target is replaced before firing. Alternative: have `GamePlayPhase` call `selectTarget` then `fireAtTarget`. Rejected: two calls that must stay in order belong in the store, and the store spec can test it directly.
- **The snackbar is not closed on `dblclick` explicitly.** It closes through the existing effect when the store clears the target after the shot is recorded, and stays open with its "firing" state while the request is in flight, exactly as after "Shoot". On failure the store clears the target and the error snackbar takes over, as today.

## Risks / Trade-offs

- [The first click of a double-click briefly opens the confirm snackbar before the shot is sent] → Accepted: it shows the "firing" state and closes with the result, the same as a confirmed shot. No delay is added to single clicks to suppress it.
- [Mobile browsers differ in emitting `dblclick` on double-tap; with page zoom enabled some use double-tap to zoom] → The grid cells keep the select-and-confirm flow, so touch players are never blocked. Implementation checks the cells' `touch-action` so a double-tap on the board is not consumed by zoom where it can be avoided.
- [An accidental double-click fires without confirmation] → That is the intended shortcut; a single click still confirms.
