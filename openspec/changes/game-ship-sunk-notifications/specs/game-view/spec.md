# Spec Delta

## MODIFIED Requirements

### Requirement: The view shows the caller's ships and never the opponent's
`me.ships` SHALL list each ship the caller has placed as `{ kind, column, row, orientation }`, where `kind` is one of `carrier`, `battleship`, `cruiser`, `submarine` or `destroyer`, `column` and `row` are the 0-based origin cell, and `orientation` is `horizontal` or `vertical`. The view SHALL NOT contain an opponent ship that has an un-hit cell, its cells or the opponent's ship count, in any game state.

#### Scenario: Own ships are returned
- **WHEN** player A placed the carrier at column 0, row 0, horizontal and reads the game
- **THEN** `me.ships` contains `{ kind: "carrier", column: 0, row: 0, orientation: "horizontal" }`

#### Scenario: Opponent ships are hidden
- **WHEN** player B placed all five ships, player A has sunk none of them, and player A reads the game
- **THEN** the response body contains no ship placement or ship cell of player B

#### Scenario: A partly hit ship stays hidden
- **WHEN** player A has hit four of the five cells of player B's carrier and reads the game
- **THEN** the response body contains no placement of the carrier

## ADDED Requirements

### Requirement: The view shows the opponent's sunk ships
When an opponent exists, `opponent.sunkShips` SHALL list the opponent's ships of which the caller has hit every cell, in the same notation as `me.ships`, in the order they were sunk. It SHALL be empty while the caller has sunk none.

#### Scenario: No ship sunk yet
- **WHEN** player A has sunk none of player B's ships and reads the game
- **THEN** `opponent.sunkShips` is an empty list

#### Scenario: A sunk opponent ship is revealed
- **WHEN** player A has hit every cell of player B's cruiser, placed vertically from column 2, row 5, and reads the game
- **THEN** `opponent.sunkShips` contains `{ kind: "cruiser", column: 2, row: 5, orientation: "vertical" }`

#### Scenario: Each player sees only the ships they sank
- **WHEN** player A has sunk player B's cruiser and player B reads the game
- **THEN** `opponent.sunkShips` in B's view lists only A's ships that B has sunk, and B's cruiser appears in B's `me.ships` as before
