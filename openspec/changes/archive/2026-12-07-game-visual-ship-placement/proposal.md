# Proposal

## Why

On the placement screen every ship is a rounded bar with a bridge mark, so the fleet reads as five lengths rather than five ships. The design system now has a drawn top view of every ship, at exactly its footprint (`src/Frontend/public/ships/top/`). Placing those drawings makes the placement phase look like positioning a fleet.

Today, the "placed" settle glow plays only when a ship first appears on the board, not when it is moved or rotated. As a result, a change to a ship's position has no visual confirmation.

## What Changes

- The ship list shows each unplaced ship as its horizontal top view, drawn at its length, next to its name and cell count.
- The ships on the placement board are drawn as top views: the horizontal drawing (bow right) for horizontal ships and the vertical drawing (bow down) for vertical ones. Each drawing spans exactly the cells the ship covers. Rotating a ship switches between the two drawings.
- Dragging shows the top view: the ship under the pointer, and the preview over the cells it would cover. The preview has the valid (accent glow) or invalid (danger glow plus hatch) state of the design system, drawn on the image.
- The active ship keeps its accent border and its rotate control on the drawing.
- Every accepted placement, move or rotation plays the design system's placed animation once: a short secondary glow that settles the ship in place. Ships drawn when the screen loads or reloads do not play it. Under reduced motion the ship appears at rest at once.
- The bar drawing (`.bs-ship` hull) is no longer used on the placement screen. The battle-stage fleet grid keeps it until a later change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `placement-screen`:
  - The board and ship list draw ships as their top views.
  - A new requirement covers dragging: the top view, with the valid or invalid state.
  - A new requirement covers the placed animation after every accepted placement, move or rotation.

## Impact

- **Frontend only.**
  - Placement components: `placement-board.*`, `ship-list.*`, `placement-phase.*`.
  - A small shared ship-image piece that maps kind and orientation to the asset path.
  - Placement styles in `styles/_game.scss` (the top-view placing states and the placed keyframes) and their specs.
- **Assets.** The top-view SVGs already in `src/Frontend/public/ships/top/`. No new assets.
- **No backend, API or event changes.** Placement requests are unchanged.
- **Docs.** `docs/design-system.md` section 8.2 describes the placing states on the top views and the placed animation (glow plus a slight scale settle).
- **Related changes.**
  - `game-ship-sunk-notifications` also introduces the top views, on the battle board.
  - Both should share the kind-to-asset mapping. Whichever lands second reuses it.
