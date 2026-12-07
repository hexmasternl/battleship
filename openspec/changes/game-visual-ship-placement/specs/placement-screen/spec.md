# Spec Delta

## MODIFIED Requirements

### Requirement: The screen shows the board and the fleet
The placement screen SHALL show a 12x12 grid with column labels A to L and row labels 1 to 12, the caller's placed ships on the grid, and a ship list with every ship not yet placed. Each ship in the list SHALL show its name, its length as cells and its top-view drawing at that length, so all sizes are visibly different. Each placed ship SHALL be drawn as its top view spanning exactly the cells it covers: bow to the right when horizontal, bow down when vertical.

#### Scenario: Nothing placed yet
- **WHEN** player A opens the placement screen with no ships placed
- **THEN** the grid is empty and the ship list shows Carrier 5, Battleship 4, Cruiser 3, Submarine 3 and Destroyer 2, each with its horizontal top view drawn at its length

#### Scenario: Some ships placed
- **WHEN** player A has placed the carrier and the cruiser
- **THEN** both appear on the grid as their top views and the ship list shows only the battleship, the submarine and the destroyer

#### Scenario: Orientation picks the drawing
- **WHEN** the cruiser is placed vertically with its origin on B2
- **THEN** the cruiser's vertical top view, bow down, covers exactly B2, B3 and B4

#### Scenario: Rotation switches the drawing
- **WHEN** the active destroyer at origin C4 horizontal is rotated
- **THEN** the destroyer is drawn with its vertical top view over C4 and C5

### Requirement: Ships are placed and moved by drag and drop
A ship SHALL be dragged from the ship list onto the grid, and a placed ship SHALL be dragged to another position on the grid. While a ship is dragged, the ship under the pointer SHALL be its top view, and the cells it would cover SHALL show its top view in the valid or invalid placing state. A drop at a valid position SHALL place the ship there with its current orientation; a drop at an invalid position or outside the grid SHALL leave the ship where it was. A dragged ship SHALL keep its orientation; a ship from the list is horizontal.

#### Scenario: Drag from the list
- **WHEN** player A drags the destroyer from the list and drops it with its first cell on C4
- **THEN** the destroyer covers C4 and D4 and leaves the list

#### Scenario: Invalid drop
- **WHEN** player A drops the battleship where it would overlap the carrier
- **THEN** the battleship stays where it was before the drag and the overlap is shown as invalid while dragging

#### Scenario: The dragged ship is a top view
- **WHEN** player A drags the submarine over a free part of the grid
- **THEN** the pointer carries the submarine's top view, and the cells it would cover show the submarine's top view with the valid state's accent glow

#### Scenario: Invalid state on the drawing
- **WHEN** player A drags the battleship over cells where it would overlap the carrier
- **THEN** the battleship's top view over those cells shows the invalid state: a danger glow and a hatch, so the state is not shown by colour alone

## ADDED Requirements

### Requirement: A placed ship settles with a glow
Each accepted placement, move or rotation SHALL play the design system's placed animation once on that ship: a short secondary glow with a slight settle that fades to rest. Ships shown because the screen loaded or reloaded the game SHALL NOT play it, and neither SHALL a ship whose drop was refused locally. When the user prefers reduced motion, the ship SHALL appear at rest at once.

#### Scenario: Placing a ship
- **WHEN** player A drops the destroyer on a valid position
- **THEN** the destroyer's top view plays the placed animation once and then rests without glow

#### Scenario: Moving a ship
- **WHEN** player A moves the placed cruiser to another valid origin by tap or keyboard
- **THEN** the cruiser plays the placed animation once at its new position

#### Scenario: Rotating a ship
- **WHEN** player A rotates the active cruiser and the rotation is accepted
- **THEN** the cruiser plays the placed animation once in its new orientation

#### Scenario: Only the changed ship settles
- **WHEN** four ships are placed and player A moves the submarine
- **THEN** only the submarine plays the placed animation

#### Scenario: Loading the screen
- **WHEN** player A opens or reloads the placement screen with three ships placed
- **THEN** the three ships are drawn at rest and none plays the placed animation

#### Scenario: Refused rotation
- **WHEN** a rotation is refused because the ship would leave the board
- **THEN** the ship does not play the placed animation

#### Scenario: Reduced motion
- **WHEN** the operating system reports `prefers-reduced-motion: reduce` and player A places a ship
- **THEN** the ship appears at rest at once without glow or scale
