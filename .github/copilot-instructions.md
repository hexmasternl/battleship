# Battleship

.NET solution (`src/Battleship.slnx`) with one project group per service under `src/` (`Users`, `Games`, `Aspire` for hosting). Planning is spec-driven with OpenSpec (`openspec/`).

## OpenSpec changes follow the git flow skill

Every OpenSpec change is governed by the `openspec-git-flow` skill (`.github/skills/openspec-git-flow/SKILL.md`). Load it before the `opsx-propose`, `opsx-apply`, `opsx-archive` or `issue` prompts, or any request that proposes, implements or archives a change. The rules in short:

- `main` and `development` both live in the main worktree (this repository checkout). Never create a worktree for either. If `development` is missing, create it from `main`.
- A proposal is created on `development` and committed there autonomously (`chore(openspec): propose <name>`), staging only the change directory.
- Applying a change always happens in its own worktree at `worktrees/<change-name>` on branch `change/<change-name>`, created from `development`. Commit after every task with a logical message. When all tasks are done, push and open a pull request into `development`. Do not merge it.
- Archiving happens on `development` after the pull request is merged, and the result is committed there autonomously (`chore(openspec): archive <name>`). Then the change worktree and branch are removed.
- Never commit to `main` directly, never force-push, never merge pull requests from a workflow.

## GitHub issues and changes

The `openspec-github-issues` skill (the `issue` prompt) triages issues, labels and types them, proposes a linked change, and keeps the issue in sync through implementation and archive. Issue to change links live in `openspec/changes/<name>/github-issue.yaml`.

## Frontend work uses the Angular agent

The Angular app under `src/Frontend/` (Angular 22, Angular Material 22.2.2, zoneless, signals) is built by the `angular-frontend` agent (`.github/agents/angular-frontend.agent.md`). Use it for any screen, component, store, form, Material or frontend test work. It keeps component data in a local immutable state store exposed as read-only signals.

## Other work has its own agent

Each agent is defined in `.github/agents/<name>.agent.md`. Builders change code in their area; critics and verifiers only read, probe and report, and send fixes to the builder that owns the code.

| Agent | Kind | Use it for |
|---|---|---|
| `dotnet-backend` | builder | Any C# in the modules under `src/`: endpoints, handlers, domain, data, integration events, DevBot |
| `backend-test-engineer` | builder (tests) | Backend unit, integration and Aspire tests, Bogus factories, coverage, turning spec scenarios into tests |
| `platform-engineer` | builder | Aspire AppHost and ServiceDefaults, Dapr, gateway, Bicep in `infra/`, GitHub workflows, dev container |
| `workshop-author` | builder (docs) | Labs in `lab/`, the lab deck, the `presentation/` deck, attendee docs in English and Dutch |
| `e2e-verifier` | verifier | Running the app isolated and checking a change in a real browser; the "run the app and check" tasks of a change |
| `design-system-critic` | critic | Every UX/UI or styling change: compliance with `docs/design-system.md`, tokens, motion, contrast, focus |
| `pen-tester-critic` | critic | Security review and local penetration testing, backend first; never against a deployed environment |
| `change-reviewer` | critic | Checking an implementation against its OpenSpec change before merge or archive |

A frontend change with a visible result is reviewed by `design-system-critic` before its pull request is opened. A change that touches authentication, authorization, the event stream, public endpoints or infrastructure is reviewed by `pen-tester-critic`.

## Gateway routes are owned by a skill

The YARP `gateway` in the Aspire AppHost is the single backend endpoint the frontend calls locally; it routes each module prefix, the event stream included, to the module API. Its route table (`GatewayRoutes.cs` in the AppHost) is owned by the `yarp-gateway-routes` skill (`.github/skills/yarp-gateway-routes/SKILL.md`). Load it when a backend module or `*.Api` project is added, when an API maps an endpoint under a new first path segment, or when the route table changes. Every new, renamed or removed prefix is proposed and approved before it is added.

## Azure routing is kept in sync by a skill

In Azure the same prefixes are routed by an HTTP route configuration on the Container Apps environment, generated from `infra/gateway-routes.json` by `infra/modules/routing.bicep`. The `container-apps-route-sync` skill (`.github/skills/container-apps-route-sync/SKILL.md`) owns those two files: it regenerates the file from `GatewayRoutes`, and compares table, file and the live environment. Load it after the route table changes, when `GatewayRoutesFileTests` fails, or when asked whether the deployed routing matches local development.
