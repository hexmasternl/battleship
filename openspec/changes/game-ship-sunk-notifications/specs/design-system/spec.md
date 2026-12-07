# Spec Delta

## MODIFIED Requirements

### Requirement: Game page elements are specified
The design system SHALL specify the 12x12 playing grid with row and column coordinates, the five ships (Carrier 5, Battleship 4, Cruiser 3, Submarine 3, Destroyer 2) at one cell wide in horizontal and vertical orientation, the placing-stage states (valid placement, invalid placement, placed), and the battle-stage cell states (unknown, miss, hit, sunk).

#### Scenario: Grid has twelve by twelve cells with coordinates
- **WHEN** the playing grid is rendered in the showcase
- **THEN** it shows 144 cells, column labels A to L and row labels 1 to 12

#### Scenario: Ships render at their documented lengths
- **WHEN** the fleet is rendered in the showcase
- **THEN** each of the five ships spans exactly its documented number of cells and appears once horizontally and once vertically

#### Scenario: Every cell state is distinguishable
- **WHEN** the unknown, miss, hit and sunk cell states are rendered side by side
- **THEN** each state is distinguishable by colour and by a non-colour cue (shape, icon or pattern)

## ADDED Requirements

### Requirement: Fleet visuals are specified
The design system SHALL provide, for each of the five ships, a top view for horizontal placement (bow right), a top view for vertical placement (bow down), a side profile and a sinking sequence that plays once. They SHALL be static files shipped with the frontend, named after the game's ship kinds. Their colours SHALL come from the design tokens, with the token values as fallbacks.

#### Scenario: Every ship has every view
- **WHEN** the fleet visuals folder of the frontend is listed
- **THEN** it holds a horizontal top view, a vertical top view, a side profile and a sinking sequence for each of `carrier`, `battleship`, `cruiser`, `submarine` and `destroyer`

#### Scenario: Top views keep the footprint
- **WHEN** a ship's top view is placed over the cells the ship occupies
- **THEN** the drawing spans exactly the ship's length in cells by one cell

#### Scenario: Sinking is shown without motion
- **WHEN** a sinking sequence is shown while the operating system reports `prefers-reduced-motion: reduce`
- **THEN** it shows a still frame of the ship half under water and nothing loops

#### Scenario: Visuals are documented
- **WHEN** the reference document is read
- **THEN** it lists the fleet visual files, their sizes and their use, and links the companion page that shows them
