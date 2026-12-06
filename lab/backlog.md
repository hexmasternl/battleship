# Additional lab ideas

Further extensions, not commitments.

| Idea | Attendee addition | What it teaches | Boundary |
| --- | --- | --- | --- |
| Stats screen | An Angular leaderboard view calling `/games/stats` | Frontend resource, gateway, end-to-end check | Use the Angular frontend agent and its conventions |
| Database admin UI | Add pgAdmin or pgweb through the Aspire integration | Integration extensions, no hand-configured connections | Development only |
| Agents in parallel worktrees | Two agents each run `aspire start --isolated` in their own worktree | Isolation of ports and secrets per instance | Instructor demo |
| Export stats to blob storage | Add a blob container on the existing storage resource | Another client integration on existing infrastructure | Keep table storage untouched |
| Deployment artifacts | Run `aspire publish` and inspect the output | Local orchestration vs. deployment | Instructor demo; Dapr components need extra thought |

Any new public route prefix goes through the repository's gateway-route approval and Azure route-sync workflows.
