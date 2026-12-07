## Why

Firing a shot now always takes two steps: select a cell on the "You" board, then choose "Shoot" in the confirm snackbar. Experienced players who already know where they want to fire have to move between the board and the snackbar for every shot. A double-click (or double-tap) on a cell is a fast, familiar shortcut that fires at once, while the existing select-and-confirm flow stays for anyone who wants the safety of a confirmation.

## What Changes

- Double-clicking a selectable cell on the "You" board fires a shot at that cell immediately, without the "Shoot" step in the snackbar.
- The existing select-and-confirm flow stays unchanged and remains the only way to shoot by keyboard.
- Double-clicking a cell that may not be fired at (no turn, a shot in flight, already shot, finished game) does nothing, exactly like a single click on it.
- A double-click sends at most one shot request, even though its first click also selects the cell and opens the confirm snackbar; the snackbar closes once the shot is recorded, as it does after "Shoot".
- The help text in the info section mentions the double-click shortcut.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `game-play-page`: the requirement "A shot is selected and confirmed before it is fired" gains a double-click shortcut that fires at the activated cell directly.

## Impact

- Frontend only (`src/Frontend/`): `TargetGrid` (`target-grid.ts`/`.html`) gets a double-click output, `GamePlayPhase` wires it to the `GamePageStore`, and the store gets a way to select and fire at a cell in one step that reuses the existing in-flight guard of `fireAtTarget`.
- Help copy in `welcome/info-section.html`.
- No backend, API, event or gateway change.
