# Spec Delta

## ADDED Requirements

### Requirement: A sinking shot is announced to the shooter
When a stored shot hits the last un-hit cell of one of the opponent's ships, the Games service SHALL publish a `game.ship-sunk.v1` event addressed to the shooter only, carrying the sunk ship's kind and position. It SHALL be published after the shot fired event of that shot and before the turn changed or game ended event. A hit that leaves a ship with an un-hit cell SHALL NOT publish it. A publish failure SHALL be logged with the game code and SHALL NOT fail the shot.

#### Scenario: Events after a sinking shot
- **WHEN** player B's cruiser lies at columns 4 to 6 of row 2, columns 4 and 5 were already hit, and player A fires at column 6, row 2
- **THEN** a `game.shot-fired.v1` envelope to A and B with `hit` true is published, followed by a `game.ship-sunk.v1` envelope with target kind `user` and target A only, with `kind` `cruiser`, `column` 4, `row` 2 and `orientation` `horizontal`, followed by a `game.turn-changed.v1` envelope to A and B

#### Scenario: The defender is not addressed
- **WHEN** player A sinks a ship of player B
- **THEN** the `game.ship-sunk.v1` envelope does not list B among its targets

#### Scenario: A hit that sinks nothing
- **WHEN** player A hits a ship of player B that still has an un-hit cell
- **THEN** no `game.ship-sunk.v1` envelope is published for that shot

#### Scenario: Publish failure
- **WHEN** the sinking shot is stored but publishing `game.ship-sunk.v1` fails
- **THEN** the response is still `200 OK` with the shot result, the turn changed event is still published, and an error naming the game code is logged

### Requirement: The shot response reports a sunk ship
When a shot sinks one of the opponent's ships, the response of `POST /games/{code}/shots` SHALL include, next to `column`, `row`, `hit` and `state`, a `sunkShip` object `{ kind, column, row, orientation }` describing that ship in the game view's ship notation. When the shot sinks no ship, `sunkShip` SHALL be `null`.

#### Scenario: Sinking shot response
- **WHEN** player A's shot at column 6, row 2 sinks player B's cruiser placed horizontally from column 4, row 2
- **THEN** the response has `hit` true and `sunkShip` `{ kind: "cruiser", column: 4, row: 2, orientation: "horizontal" }`

#### Scenario: Ordinary hit or miss response
- **WHEN** player A's shot misses, or hits a ship that still has an un-hit cell
- **THEN** the response has `sunkShip` `null`
