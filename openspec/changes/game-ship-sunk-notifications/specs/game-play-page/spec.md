# Spec Delta

## MODIFIED Requirements

### Requirement: Two tabs show the two boards
The game play view SHALL show two tabs, "You" and "Opponent". "You" SHALL show a 12x12 grid of the opponent's waters with only the shots fired by the player: a light grey dot for a miss and a red dot for a hit. It SHALL also show the opponent's ships that the player has sunk, and no other opponent ship. "Opponent" SHALL show a 12x12 grid of the player's own board with the player's ships and the shots fired by the opponent, marked the same way.

#### Scenario: You tab content
- **WHEN** the player has fired a hit at C5 and a miss at D9, has sunk no ship, and opens the "You" tab
- **THEN** the grid shows a red hit marker at C5, a grey miss marker at D9, no other markers and no ships

#### Scenario: Opponent tab content
- **WHEN** the opponent has fired a hit on the player's carrier and the player opens the "Opponent" tab
- **THEN** the grid shows all five of the player's ships and a red hit marker on the carrier cell

#### Scenario: Markers are not colour only
- **WHEN** a hit and a miss marker are shown side by side
- **THEN** they differ by a non-colour cue as well as by colour, and each cell exposes its coordinate and state to assistive technology

### Requirement: The view resynchronises after a dropped stream
When the event stream returns to open after reconnecting, the page SHALL reload the game state and replace its boards, its sunk ships and its turn with the server's view, so shots, sinkings and turn changes missed while disconnected are shown.

#### Scenario: Missed opponent shot
- **WHEN** the stream drops, the opponent fires, and the stream reopens without replaying that event
- **THEN** after the reopen the "Opponent" board shows the opponent's shot and the page shows that the player has the turn

#### Scenario: Missed sinking
- **WHEN** the player sinks the opponent's submarine from another browser tab while this page's stream is down, and the stream reopens without replaying the ship sunk event
- **THEN** after the reopen the "You" board draws the submarine, and no sunk dialog opens

## ADDED Requirements

### Requirement: Sunk ships are drawn on the You board
On the "You" board, each sunk opponent ship SHALL be drawn with its top-view drawing over exactly the cells it occupies: the horizontal drawing with the bow to the right, or the vertical drawing with the bow down. Its hit markers SHALL stay visible on top. Each of its cells SHALL expose to assistive technology that it belongs to a sunk ship and which one. A ship SHALL be drawn as soon as the player's shot response or the ship sunk event reports it, or a loaded game lists it as sunk.

#### Scenario: Ship drawn after the sunk event
- **WHEN** the `game.ship-sunk.v1` event for this game reports the cruiser at column 4, row 2, horizontal
- **THEN** the "You" board draws the cruiser's horizontal top view over E3, F3 and G3, with the three hit markers still visible

#### Scenario: Vertical ship
- **WHEN** a loaded game lists the opponent's destroyer as sunk at column 9, row 0, vertical
- **THEN** the "You" board draws the destroyer's vertical top view over J1 and J2

#### Scenario: Sunk cells are announced
- **WHEN** assistive technology reads cell F3 of the sunk cruiser
- **THEN** it announces the coordinate, a hit, and that the cruiser is sunk

#### Scenario: Unsunk ships stay hidden
- **WHEN** the player has hit two cells of the opponent's battleship
- **THEN** the "You" board shows two hit markers and draws no part of the battleship
