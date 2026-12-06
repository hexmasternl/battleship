# 03 - Test the distributed app

**Time:** 25 minutes.
**Requires:** lab 02 or checkpoint `lab-03-start`, the supplied test fixture.

## Goal

Test the composed system with real dependencies started by the test itself, instead of mocks or fixed ports.

## What is supplied

- An xUnit fixture shell around `DistributedApplicationTestingBuilder` with lifecycle and isolation helpers.
- A gateway client helper that creates a user, creates a game against the dev bot or a second test user, places ships and fires a shot.

## Steps

1. Ask the agent to compare the existing Aspire test project (model tests over the AppHost) with a test that actually starts the AppHost, and to propose two acceptance checks.
2. Complete the fixture: start the AppHost, wait for the Games API to be healthy (which implies the initializer completed), and get the gateway endpoint from the test app.
   The fixture never attaches to your running app or persistent storage.
3. Test 1: right after startup, `GET /games/stats` returns a non-empty seeded leaderboard.
4. Test 2: fire one shot through the gateway and assert that the shooter's shot count went up by one.
   No full game, no fixed sleeps.
5. Ask the agent to break the `stats-db` reference in the AppHost, show the relevant test failing with a clear message, then restore it.

## Evidence of completion

- Both tests run against test-owned resources and pass twice in a row.
- A broken reference makes a test fail with useful output, not a hang.
- Nothing in the core path is mocked.

## Agent prompt

> Propose two acceptance tests for player stats: seeded data after startup, and one shot through the gateway updating the shooter's stats. Complete the supplied AppHost fixture using discovered endpoints and readiness waits, without mocking the database. After approval, add the tests, show a relevant failing case first, then make them pass.

## Discussion

What does this test prove that a unit test of the recorder cannot?
What does it cost in run time, and where would you run it in CI?
