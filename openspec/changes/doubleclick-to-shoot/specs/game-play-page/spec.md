## MODIFIED Requirements

### Requirement: A shot is selected and confirmed before it is fired
While the player has the turn and no shot is in flight, every cell of the "You" grid the player has not fired at SHALL be selectable by tap, click or keyboard. Selecting a cell SHALL mark it as the target and show an interactive snackbar naming the cell with "Cancel" and "Shoot" actions, on every device. "Cancel" SHALL clear the target and send nothing; selecting another cell SHALL move the target; "Shoot" SHALL fire the shot.

As a shortcut, double-clicking (or double-tapping, where the browser reports it as a double-click) a selectable cell SHALL fire the shot at that cell at once, without choosing "Shoot". A double-click SHALL send exactly one shot request, and the confirm snackbar SHALL close as it does after "Shoot". Double-clicking a cell that is not selectable SHALL do nothing. The select-and-confirm flow SHALL remain available, and keyboard players SHALL keep using it.

#### Scenario: Confirmed shot
- **WHEN** the player has the turn, selects E7 and chooses "Shoot"
- **THEN** exactly one shot request for E7 is sent and the snackbar closes

#### Scenario: Cancelled shot
- **WHEN** the player selects E7 and chooses "Cancel"
- **THEN** no request is sent, the target mark is removed and the player still has the turn

#### Scenario: Target moves
- **WHEN** the player selects E7 and then selects F2 before choosing an action
- **THEN** F2 is the only marked target and the snackbar names F2

#### Scenario: Already shot cell
- **WHEN** the player has the turn and activates a cell they already fired at
- **THEN** no target is set and no snackbar is shown

#### Scenario: Without the turn
- **WHEN** the opponent has the turn and the player activates a cell on the "You" grid
- **THEN** no target is set and no snackbar is shown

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
