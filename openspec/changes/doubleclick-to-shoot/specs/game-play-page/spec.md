## ADDED Requirements

### Requirement: A double-click fires a shot at once
Besides select and confirm, double-clicking a selectable cell of the "You" grid (or double-tapping it, where the browser reports a double-click) SHALL fire the shot at that cell without choosing "Shoot". It SHALL send exactly one request, and the confirm snackbar SHALL close as after "Shoot". Double-clicking a cell that is not selectable SHALL do nothing. Select and confirm SHALL remain available, including by keyboard.

#### Scenario: Double-click fires at once
- **WHEN** the player has the turn and double-clicks E7
- **THEN** exactly one shot request for E7 is sent without choosing "Shoot", and the snackbar is closed once the shot is recorded

#### Scenario: Double-click on another cell than the target
- **WHEN** the player has selected E7 and then double-clicks F2
- **THEN** exactly one shot request for F2 is sent and no request for E7 is sent

#### Scenario: Double-click on an already shot cell
- **WHEN** the player has the turn and double-clicks a cell they already fired at
- **THEN** no request is sent, no target is set and no snackbar is shown

#### Scenario: Double-click without the turn
- **WHEN** the opponent has the turn and the player double-clicks a cell on the "You" grid
- **THEN** no request is sent and no target is set

#### Scenario: Double-click while a shot is in flight
- **WHEN** the player's shot at E7 is in flight and the player double-clicks F2
- **THEN** no request for F2 is sent

#### Scenario: Select and confirm still works
- **WHEN** the player selects E7 with the keyboard and chooses "Shoot"
- **THEN** exactly one shot request for E7 is sent
