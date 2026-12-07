# Tasks

## 1. Ship top view piece and styles

- [x] 1.1 Create the standalone `ShipTopView` component in `src/Frontend/src/app/games/` (inputs `kind`, `orientation`, optional `state`). It renders `ships/top/{kind}[-v].svg` with `NgOptimizedImage` `fill` and `alt=""`. Verify with a spec: the source for every kind in both orientations, the `is-valid`/`is-invalid` host classes, and an empty alt.
- [x] 1.2 Add the top-view placing states (`.bs-ship-top.is-valid`, `.is-invalid` with the hatch, `.is-active`) and the `bs-ship-placed` keyframes, with their reduced-motion override, to `styles/_game.scss`, using tokens only. Verify with `game-styles.spec.ts` assertions for the new rules and the reduced-motion block.

## 2. Ship list

- [ ] 2.1 Replace the `.bs-ship` hull in `ship-list.html` with a horizontal `ShipTopView` sized by `--ship-length`, and adjust `ship-list.scss`. Verify with `ship-list.spec.ts`: each entry shows its name, its cell count and the top view for its kind, and the lengths differ in width.

## 3. Placement board

- [ ] 3.1 Draw placed ships in `placement-board.html` with `ShipTopView` inside the existing slot and button: the drawing follows the orientation, and the active ship keeps its accent outline and rotate control. Verify with `placement-board.spec.ts`: a horizontal ship and a vertical ship cover their grid areas with the right image source, the button labels are unchanged, and after a rotation the vertical image is shown.
- [ ] 3.2 Draw the drop preview as a `ShipTopView` with the valid or invalid state. Verify with specs that a valid preview has the valid class and an overlapping preview the invalid class with the hatch element.

## 4. Placed animation

- [ ] 4.1 Add `settling: { kind, seq } | null` to `GamePageState`, set it in `place()` only when a placement is accepted (rotation included), leave it out of loads, and expose it read-only. Verify with `game-page.store.spec.ts`: an accepted place, move and rotate each increment `seq` for that kind; a refused placement and a reload do not.
- [ ] 4.2 Pass `settling` from `placement-phase` into the board and re-create only the settling ship's drawing wrapper per `seq`, so `bs-ship-placed` plays on it. Verify with specs: moving the submarine twice creates a new wrapper each time while the slot element, and its focus after a keyboard move, are kept; other ships' wrappers are untouched; a freshly loaded board has no ship playing the animation.

## 5. Docs and checks

- [ ] 5.1 Update `docs/design-system.md` 8.2 with the placing states on top views and the placed settle (glow plus slight scale). Run the token agreement check from section 11.3 and confirm "token sets identical".
- [ ] 5.2 Run `ng test` and `ng build` for the frontend; both green.
- [ ] 5.3 Run the app, open a game in placement, and check in a 360px and a 1280px viewport:
  - drag from the list (top view under the pointer, valid and invalid previews);
  - drop, tap-place, keyboard move and rotate each play the glow once;
  - a reload plays none;
  - reduced-motion emulation shows ships at rest.

  Record the result in the pull request's verification section.
