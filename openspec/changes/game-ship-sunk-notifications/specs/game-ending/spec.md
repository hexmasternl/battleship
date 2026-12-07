# Spec Delta

## MODIFIED Requirements

### Requirement: The end of the game is announced to both players
When a shot completes the game, the Games service SHALL publish the shot fired event for that shot first, then the ship sunk event for the opponent's last ship addressed to the shooter only, then a `game.ended.v1` event addressed to both players of the game with reason `completed` and the winner's player id. It SHALL NOT publish a turn changed event for the winning shot. A publish failure SHALL be logged with the game code and SHALL NOT undo the completed game or fail the shot.

#### Scenario: Events on the winning shot
- **WHEN** player A's shot completes game `ABCD1234` with players A and B
- **THEN** a `game.shot-fired.v1` envelope for the shot is published, followed by a `game.ship-sunk.v1` envelope with target kind `user` and target A only for B's last ship, followed by a `game.ended.v1` envelope with target kind `game`, target player ids A and B, and payload `gameId`, `gameCode` `ABCD1234`, `reason` `completed` and `winnerId` A

#### Scenario: No turn change on the winning shot
- **WHEN** player A's shot completes the game
- **THEN** no `game.turn-changed.v1` envelope is published for that shot

#### Scenario: Publish failure after the winning shot
- **WHEN** the winning shot is stored but publishing `game.ended.v1` fails
- **THEN** the shot response still succeeds, the game remains `Completed` with A as the winner, and an error naming the game code is logged
