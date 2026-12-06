# 07 - Agent diagnoses a broken system

**Time:** 30 minutes.
**Requires:** lab 03.

## Goal

Let the agent find and fix problems purely from runtime evidence exposed by Aspire, then prove the fix.

## Steps

1. Check out the supplied fault branch.
   It injects two or three realistic faults in the stats path, for example a wrong connection name, a missing wait, or an override that makes startup validation fail.
   Do not read the diff.
2. Start the app with `aspire start --isolated`, so it runs next to any existing instance with its own ports and secrets.
3. Give the agent only the symptom: "my stats don't change when I shoot".
   It must diagnose from resource state, health, logs and traces, and state its evidence for each fault before editing anything.
4. Review its plan, let it fix, and require proof: the lab 03 tests pass and a shot changes the stats.
5. Compare notes with a neighbour: which tool calls found the fault fastest, and where did the agent guess?

## Evidence of completion

- Each fault was named with the runtime evidence that revealed it.
- Fixes are minimal.
- Tests pass and a real shot updates the stats.
- The agent's summary cites tool output; no invented resource names, URLs or tool results.

## Agent prompt

> My stats don't change when I shoot. Diagnose using only the running app through the Aspire MCP tools and CLI. For each problem, state the evidence before proposing a fix. After my approval, fix it and prove it with the integration tests and one real shot. Ask before anything destructive.

## Manual route and safety

Without an agent, follow the same evidence-first steps with `aspire describe`, `aspire logs`, `aspire otel logs`, `aspire otel traces` and the dashboard.
Never put secrets in prompts, use `aspire stop --force`, push or deploy as part of this exercise.
