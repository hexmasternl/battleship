# Tasks

Frontend work is done by the `angular-frontend` agent. Tests run with `ng test --include <glob>` from `src/Frontend`.

## 1. Store

- [x] 1.1 Add `fireAt(cell)` to `GamePageStore` that sets the target to `cell` and fires through `fireAtTarget()`, doing nothing when `canFire` is false or the cell was already shot; verify with new cases in `game-page.store.spec.ts`: one request for the cell, a request for the new cell (not the old target) when another cell was selected, no request without the turn, no request for an already shot cell, and no second request while one is in flight

## 2. Board and play phase

- [x] 2.1 Add a `cellFired` output to `TargetGrid` emitted on `(dblclick)` of a selectable cell only, and make sure the cells' `touch-action` does not let double-tap zoom swallow the gesture; verify with `target-grid.spec.ts` cases: a double-click on a selectable cell emits `cellFired` once, on an already shot cell or with `canShoot` false it emits nothing
- [ ] 2.2 Wire `(cellFired)` in `game-play-phase.html` to `store.fireAt($event)`; verify with `game-play-phase.spec.ts` cases: double-clicking E7 sends exactly one shot request for E7 and the confirm snackbar is closed after the shot is recorded; in read-only (finished game) mode a double-click sends nothing

## 3. Help text

- [ ] 3.1 Mention in `welcome/info-section.html` that a cell can be double-clicked (or double-tapped) to fire at once, besides selecting it and choosing "Shoot"; verify the welcome page spec still passes and the text renders

## 4. Integration

- [ ] 4.1 Run the full frontend test suite (`ng test`) and `ng build` from `src/Frontend`, and verify both pass
- [ ] 4.2 Play a started game against the dev opponent in a browser: double-click a cell and confirm one shot is fired and its marker appears, and that select-then-"Shoot" still works
