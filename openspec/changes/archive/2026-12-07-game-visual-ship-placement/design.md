# Design

## Context

See `proposal.md` for the motivation and `specs/placement-screen/spec.md` for the behaviour.

**Today.**
- `PlacementBoard` draws each placed ship as a `.bs-ship.is-placed` button inside a `cdkDrag` slot, positioned on the board's overlay grid by `gridArea()`. The drag preview over the cells is a second `.bs-ship` with `.is-valid` or `.is-invalid`.
- `ShipList` draws a `.bs-ship` hull sized by `--ship-length`.
- The bar look, the placing states and the `bs-ship-settle` keyframes (a box-shadow glow) live in `styles/_game.scss`. The battle-stage `fleet-grid` uses the same `.bs-ship` look.
- `@for (… track placed.kind)` keeps a ship's element alive across moves and rotations. Its CSS animation therefore plays only when the element is first created: on load, and on a ship's first placement. It never plays on a move or a rotation.
- All placement changes go through `GamePageStore.place(ship)`, the single place that accepts or refuses a placement locally. Rotation calls it too, through `rotateActive`. The store applies the change at once (`placementSent`) and saves it in the background. A refusal from the server reloads the game.

**Assets.** The top views are `ships/top/{kind}.svg` (viewBox `L·100 × 100`, bow right) and `ships/top/{kind}-v.svg` (`100 × L·100`, bow down), served relative to `<base href="/">`.

**Constraints.** The frontend's `CLAUDE.md` asks for `NgOptimizedImage` for static images. Every colour, size and motion value comes from the central SASS variables.

## Goals / Non-Goals

**Goals:**
- One way to turn a ship (kind, orientation) into its top-view image, usable by the placement screen now and the battle boards later.
- A placed animation triggered by the action, not by element creation, so it plays on place, move and rotate, and never on load.
- Keep the existing drag, keyboard, tap and save behaviour intact. Only the drawing changes.

**Non-Goals:**
- The battle-stage fleet grid ("Opponent" tab) keeps the bar drawing. Switching it is a separate change, and can reuse the piece from decision 1.
- No change to drag mechanics, grab-index maths, hit-testing (`cellFromPoint`) or the rotate control's tap-versus-hold rule.
- No change to placement rules, API calls or messages.

## Decisions

### 1. A small `ShipTopView` component renders the drawing

This is a presentational standalone component in `games/` (shared, not under `placement/`):
- Inputs: `kind`, `orientation`, and an optional `state` (`'valid' | 'invalid' | null`).
- It renders `<img [ngSrc]="src()" fill alt="">` inside a positioned host that fills its grid area.
- `src()` is `ships/top/${kind}${orientation === 'vertical' ? '-v' : ''}.svg`.

The image is decorative (`alt=""`) because the surrounding button or cells already name the ship. `NgOptimizedImage` with `fill` satisfies the project rule and needs no intrinsic size. Because each drawing keeps the exact footprint, it fills the slot without distortion.

*Alternatives:*
- Inline the SVG markup so it follows live tokens: the files are 6–12 KB each with prefixed ids, inlining all five adds about 45 KB to the bundle, and the fallbacks equal the tokens today.
- A CSS `background-image` on `.bs-ship`: no accessible-image semantics to opt out of, and the placing states would have to go on the box instead of the drawing.

### 2. Placing states are drawn on the image, not on the box

New global classes next to `.bs-ship` in `styles/_game.scss`, following the fleet visuals page:

| Class | Effect |
|---|---|
| `.bs-ship-top.is-valid img` | `filter: drop-shadow(...)` in the placement-valid and primary-glow colours |
| `.bs-ship-top.is-invalid img` | the danger drop-shadow, plus an `::after` diagonal hatch inset over the hull, so the invalid state is not colour only |
| `.bs-ship-top.is-active` | the accent outline and `--bs-glow-primary`, as today |

`drop-shadow` follows the hull's outline, where `box-shadow` would follow the rectangle. The existing `.bs-ship` rules stay for `fleet-grid`.

### 3. The placed animation is keyed to an action counter in the store

`GamePageState` gains `settling: { kind: ShipKind; seq: number } | null`, a UI-only field that is not persisted.

- `place(ship)` sets it with an incremented `seq` when it accepts a placement. Rotation goes through `place`, so it is covered too.
- Loads and reloads (`placementSaved`, `gameLoaded`, `placementFailed`) leave it untouched, or clear it on reload, so a reload plays nothing.
- A refused placement returns before the update, so it never animates.
- The store exposes `settling` as a read-only signal. `placement-phase` passes it to the board as an input.

The board renders the settling ship's drawing inside `@for (s of [settleKey]; track s)`, where `settleKey` is `${kind}-${seq}` for the settling ship and a constant for every other ship. A new key re-creates only that ship's `<img>` wrapper, and the CSS animation (`bs-ship-placed`) then plays from the start. The slot element, which carries `cdkDrag` and focus, is not re-created, so a ship moved by keyboard keeps its focus.

The keyframes come from the design system: a secondary `drop-shadow` glow and `scale(1.06)` that settle to none and `scale(1)` over `--bs-duration-slow` with `--bs-ease-emphasised`. Under `prefers-reduced-motion: reduce` the animation is `none`.

*Alternatives:*
- Toggle a class off and on with a forced reflow from an effect: imperative DOM work in a signal-driven component, and fragile with zoneless change detection.
- Use the Web Animations API from the component: needs element refs and its own reduced-motion check, where a CSS media query already provides it.
- Re-create the whole slot by tracking on position: loses focus and the drag registration on every move.

### 4. Ship list and drag visuals

- **Ship list.** `ShipList` replaces the `.bs-ship ship-list__hull` span with a `ShipTopView` (horizontal), sized by `--ship-length` so the five lengths stay visibly different. The CDK drag preview is a clone of the list button, so it carries the drawing without extra work.
- **Board slots.** The slot's ship button keeps its role, label, `aria-pressed` and click handler, and now contains a `ShipTopView` instead of the `.bs-ship` hull. The CDK preview of a placed ship is a clone of the slot, so the pointer also carries the top view. The rotate control already hides inside the preview.
- **Drop preview.** The preview over the cells becomes a `ShipTopView` with `state` valid or invalid, at the preview's orientation.

### 5. Docs

`docs/design-system.md` 8.2 gets a short note:
- with the top views, the placing states are applied as drop-shadows on the drawing, plus the hatch for invalid;
- the placed state's settle adds a slight scale.

The token sets stay identical (check 11.3). `fleet-visuals.html` already demonstrates this.

## Risks / Trade-offs

- **`NgOptimizedImage` warnings for SVGs, or priority hints in tests.** → Use `fill` and no `priority`. If the directive refuses SVG in this setup, fall back to a plain `<img>` with explicit `width`/`height` and record that in the task.
- **Image load flash on the first drag.** The drop preview's image is fetched when it first appears. → The ship list images are the same files and are already in the cache by the time a drag starts.
- **The `seq` keyed `@for` trick is unusual.** → Keep it in one place inside the board and comment it, and cover it with a spec that moves a ship twice and expects a new wrapper element each time and the same slot element.
- **Conflict with `game-ship-sunk-notifications`.** It also needs a kind-to-asset mapping. → Whichever change lands first adds `ShipTopView` or the path helper, and the other reuses it.

## Migration Plan

Frontend-only, with no API or data changes. Ship it with a normal frontend deploy; roll back by redeploying the previous build.
