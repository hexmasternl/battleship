# Spec Delta

## Purpose

Defines the dialog the game page shows the attacking player when a shot sinks one of the opponent's ships: when it opens, what it says and shows, how it closes, and how it sequences with the game result dialog.

## ADDED Requirements

### Requirement: The game page opens the sunk dialog when a ship sinks
When the event stream delivers `game.ship-sunk.v1` with the code of the game the page shows, or the player's own shot response reports a `sunkShip`, the page SHALL open a modal dialog for that ship. An event for another game code SHALL be ignored. Each sunk ship SHALL open the dialog once, however many times and from whichever source it is reported. The dialog SHALL NOT be opened from a page load or a reload.

#### Scenario: Sunk event for this game
- **WHEN** the page shows game `ABCD1234` and the stream delivers `game.ship-sunk.v1` with game code `ABCD1234` and kind `cruiser`
- **THEN** a modal dialog about the sunk cruiser opens

#### Scenario: Sunk event for another game
- **WHEN** the page shows game `ABCD1234` and the stream delivers `game.ship-sunk.v1` with game code `ZZZZ9999`
- **THEN** no dialog opens and the boards are unchanged

#### Scenario: Shot response and event both arrive
- **WHEN** the player's shot response reports the cruiser sunk and the `game.ship-sunk.v1` event for the cruiser in this game arrives as well, in either order
- **THEN** exactly one dialog for the cruiser opens

#### Scenario: Replayed event
- **WHEN** the event for the sunk cruiser in this game is delivered a second time after the dialog for it was opened
- **THEN** no second dialog for the cruiser opens

#### Scenario: Reload after a sinking
- **WHEN** the player reloads the page of a game in which they have sunk the cruiser
- **THEN** no sunk dialog opens and the cruiser is drawn on the "You" board

### Requirement: The sunk dialog names the ship and shows it sinking
The dialog SHALL state that every cell of the ship was hit and the ship has sunk, name the ship by its display name (Carrier, Battleship, Cruiser, Submarine or Destroyer), and play that ship's sinking animation once from its start. The animation SHALL have a text alternative naming the ship.

#### Scenario: Dialog content
- **WHEN** the dialog opens for a sunk submarine
- **THEN** it shows a heading and message saying the Submarine was sunk, and the submarine's sinking animation playing from its start

#### Scenario: Animation is not the only cue
- **WHEN** the dialog is read by assistive technology
- **THEN** the message names the sunk ship, and the animation has an accessible name that also names the ship

### Requirement: The sunk dialog respects reduced motion
When the user prefers reduced motion, the dialog SHALL show a still frame of the sinking ship instead of the animation, and the message SHALL be unchanged.

#### Scenario: Reduced motion
- **WHEN** the operating system reports `prefers-reduced-motion: reduce` and the dialog opens for a sunk destroyer
- **THEN** a still picture of the destroyer sinking is shown and nothing moves

### Requirement: The sunk dialog is closed by the player
The dialog SHALL stay open until the player closes it with its close button or the Escape key, and SHALL put the initial focus on the close button. Closing it SHALL return the player to the game page, where play continues.

#### Scenario: Close with the button
- **WHEN** the sunk dialog is open and the player activates its close button
- **THEN** the dialog closes and the game page is shown with the sunk ship drawn on the "You" board

#### Scenario: Close with Escape
- **WHEN** the sunk dialog is open and the player presses Escape
- **THEN** the dialog closes

### Requirement: Sunk dialogs come before the result dialog
When the game ends while a sunk dialog is open or pending, or the shot that ended it reported a sunk ship, the result dialog SHALL open only after every sunk dialog was closed. The page SHALL switch to its ended view at once. If two ships are reported sunk before the first dialog is closed, their dialogs SHALL be shown one after the other, in the order the events arrived.

#### Scenario: Last ship sunk
- **WHEN** the player's shot sinks the opponent's last ship, and the page receives `game.ship-sunk.v1` and `game.ended.v1` for it
- **THEN** the sunk dialog opens first, the boards are read only, and the result dialog opens after the player closes the sunk dialog

#### Scenario: Winning shot without the event stream
- **WHEN** the winning shot's response reports state `Completed` and the sunk battleship while the event stream is disconnected
- **THEN** the sunk dialog for the battleship opens first, and the result dialog opens after the player closes it
