# Workshop preflight scripts

Run from the repository root, or pass the absolute script path from any directory:

```bash
bash lab/preflight/preflight.sh
```

```powershell
& .\lab\preflight\preflight.ps1
```

Node is the shared runtime, already required by the frontend.
The runners need no Python, jq, additional npm packages or PowerShell modules.
Windows PowerShell 5.1 and PowerShell 7 use the same Node implementation as Bash 3.2 on macOS/Linux.
The frontend's locked Angular CLI declares the Node engine constraint; `packageManager` pins npm; the AppHost project pins the Aspire SDK and .NET target.
CLI and SDK are separate products, but this repository deliberately aligns the CLI, SDK, hosting, client and testing packages to 17.0.1.
Preflight checks the AppHost SDK against `aspire.config.json` and uses that aligned release as the required CLI version; the image inspector still receives the SDK package version explicitly.
The devcontainer feature has no CLI version option, so its floating CLI install is disabled and post-create installs/verifies the exact release from `aspire.config.json`.
Existing containers may need their setup rerun or a rebuild to obtain the aligned CLI; preflight itself never installs or upgrades it.
Missing prerequisites produce actionable FAIL hints, not automatic installation or initialization.
Aspire 17 reports `dcp-connection` when both probes succeed, or separate `dcp-ephemeral-certificate` and `dcp-developer-certificate` results otherwise.
Preflight treats ephemeral DCP health separately from developer certificate trust/exportability, and fails the certificate check for trust, OpenSSL cache or certutil warnings even when doctor's summary has zero failures.
The intentionally checked-in `aspire-skill-sources` warning remains an informational note; preflight does not remove agent skills.

For Linux devcontainers, rebuild with the updated configuration while retaining named volumes.
It installs `libnss3-tools`, sets `SSL_CERT_DIR` for all container processes and runs `aspire certs trust --non-interactive` on each start.
Aspire's native trust command establishes certificate trust and refreshes the OpenSSL trust cache inside the container.
Preflight still checks for partial-trust warnings; startup trust does not replace that check.
An existing-container repair, as the non-root container user with certificate tooling installed:

```bash
export SSL_CERT_DIR="/usr/lib/ssl/certs:$HOME/.aspnet/dev-certs/trust"
aspire certs trust --non-interactive
aspire doctor --format Json
```

Trust in your host browser is separate from trust inside the container.
Static skill copies may still produce a doctor warning after successful repair; that warning is expected.

## Options and results

| Bash | PowerShell | Effect |
| --- | --- | --- |
| `--check-only` | `-CheckOnly` | Prerequisites only; no restores, pulls or AppHost lifecycle |
| `--skip-images` | `-SkipImages` | Skip explicit image preparation |
| `--skip-restore` | `-SkipRestore` | Skip explicit solution restore and `npm ci` |
| `--skip-smoke` | `-SkipSmoke` | Skip AppHost startup and HTTP smoke |
| `--help` | `-Help` | Usage |

The default run performs every step, including intentional image pulls and package restores.
Preparation and smoke run against a private temporary snapshot of the current on-disk sources, including uncommitted lab and application changes.
The snapshot copies `src/`, `docs/`, `lab/` and root SDK/NuGet/MSBuild version configuration, not a git checkout or worktree.
It omits git metadata, installed frontend dependencies, build outputs, Aspire state, local secrets, certificate/key files and `.npmrc` files; source symlinks and embedded NuGet credentials cause an actionable failure rather than being followed or copied.
Use user-level credential providers for private feeds rather than copying credentials into workshop snapshots.
The snapshot gets its own `BATTLESHIP_BUILD_ROOT`, temporary directory and secrets store.
The full run restores its solution and runs `npm ci` in its frontend, so this costs extra disk space and package preparation but does not alter the attendee's checkout or installed frontend dependencies.
Selective skips only omit the named preparation step: building the image inspector or starting Aspire can still restore dependencies or pull images normally.
PASS means verified, FAIL means failed with a hint, and SKIP means not verified.
Any failed check returns nonzero; a deliberate partial run without failures returns zero but its summary says INCOMPLETE, not PASS.
Copy the final summary block into the workshop chat; it excludes bearer tokens, refresh tokens, dashboard login URLs and raw tool output.
For detailed errors, rerun the hinted command locally and do not paste secrets from its output.

## Exact image inventory

The `image-model` helper uses `DistributedApplicationTestingBuilder` to evaluate the actual AppHost in run mode, without building or starting a distributed application.
It reads `ContainerImageAnnotation` values from that model, including defaults selected by the pinned hosting packages and any explicit image overrides.
Model inspection uses a private temporary secrets store and random user-secrets identity, preventing normal AppHost secret migration or writes during construction.
This includes the Azurite emulator, rather than Azure publish-mode resources.
No separate, potentially stale image list is maintained.
PostgreSQL and Redis are pulled only when present in the current checkpoint's model.
The inspector is a small .NET 11 project under `lab/`; its testing package version is passed from the AppHost SDK pin.
To diagnose it, replace `<AppHost SDK version>` with the version from the AppHost project's `Sdk` attribute:

```bash
dotnet run --project lab/preflight/image-model/ImageModel.csproj -p:AspireVersion=<AppHost SDK version>
```

Each tool call is bounded: checks normally get 60 seconds, doctor 120 seconds, restores/image inspection/pulls/start 600 seconds each, gateway readiness 180 seconds, HTTP requests 15 seconds each and stop 60 seconds.
There is no infinite polling loop or HTTP readiness polling.

## Safety and cleanup

Aspire 17's launcher stops existing sessions with the same AppHost path before starting, even with `--isolated`.
Preflight therefore never launches the original checkout's AppHost path: every invocation has a newly created private snapshot and a distinct AppHost filesystem path.
Existing and concurrently starting editor/manual sessions in the attendee's checkout are outside that launcher's same-path selection.
An extra `aspire ps` check only diagnoses unexpected sessions in the private snapshot; it is not the isolation mechanism.
It starts with `--isolated` and a unique `--AppHostSha` so persistent containers and named volumes do not reuse the normal checkout's storage identity.
Cleanup uses both the exact AppHost path and the positive `appHostPid` returned by this invocation's JSON launch result.
It never uses `--all`, `--force`, volume deletion, Docker reset, Dapr uninstall, installation or upgrade commands.
Two short-lived guest users play a new game through the local HTTP gateway, using issued JWTs and the server-reported first turn.
Remote URLs, credential-bearing URLs and HTTP redirects are refused.

Failure and handled interruption still attempt owned-PID cleanup.
An interruption during detached startup waits for the bounded start call to return so the script can capture the launch identity before stopping it.
After verified shutdown and an empty session list for the snapshot, preflight deletes only its own temporary snapshot, build output and secrets directory.
If start times out or returns malformed JSON without a provable PID, or shutdown/session verification fails, the script reports failure, retains the snapshot and prints its path without credentials.
Inspect `aspire ps` yourself before removing a retained snapshot; sources potentially used by an active AppHost are never deleted automatically.
A hard process kill, terminal shutdown or power loss cannot guarantee cleanup.
Normal stop does not remove persistent isolated Azurite containers or volumes; these resources remain separate from your normal game data, and the script never deletes them.
Do not routinely repeat full runs just to inspect prerequisites; use check-only instead.

## Tests

```bash
node --test lab/preflight/preflight.test.mjs
bash -n lab/preflight/preflight.sh
```

Tests mock native tools and HTTP responses, with no Docker pulls, package restores, tool installs or AppHost startup.
They cover successful and failing checks, missing tools, explicit skips, random first turn, safe URL handling, snapshot contents, existing/concurrent sessions, the pinned launcher's implicit same-path stop, startup failures, interruption and PID-only cleanup.
The Bash wrapper's missing-Node test uses a private temporary directory and removes only that directory.
Validate the PowerShell wrapper with its built-in parser or invoke `-CheckOnly` on a machine with PowerShell.
These tests do not replace a full run on a prepared .NET 11/Dapr machine or native Windows rehearsal.

Certificate behavior follows [the dotnet dev-certs reference](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-dev-certs), [Aspire's DCP health checks](https://github.com/dotnet/aspire/blob/main/src/Aspire.Cli/Utils/EnvironmentChecker/DcpConnectionHealthCheck.cs), [Aspire's trust-cache checks](https://github.com/dotnet/aspire/blob/main/src/Aspire.Cli/Utils/EnvironmentChecker/DevCertsCheck.cs) and [.NET's Unix trust implementation](https://github.com/dotnet/aspnetcore/blob/main/src/Shared/CertificateGeneration/UnixCertificateManager.cs).
