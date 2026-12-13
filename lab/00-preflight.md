# 00 - Preflight

**Requires:** nothing but this repository.

## Goal

Get the app running on your machine before the workshop so you can focus on learning Aspire.

## Run preflight

1. Open a terminal at the repository root.
   If you are using a devcontainer or Codespaces, open the terminal inside it.
   See the [devcontainer / Codespaces setup](dev-container.md) if you need that route.
2. Run the script for your operating system: `lab/preflight/preflight.sh` on macOS or Linux, or `lab/preflight/preflight.ps1` on Windows.

On macOS or Linux:

```bash
bash lab/preflight/preflight.sh
```

On Windows, use PowerShell:

```powershell
& .\lab\preflight\preflight.ps1
```

For prerequisite checks without downloads, package restores or AppHost startup, add `--check-only` in Bash or `-CheckOnly` in PowerShell.
You still need a full run to finish this lab.

## Optional: use your coding agent

You do not need an agent or an AI subscription for preflight.
If you have an agent, give it this prompt:

> Run the workshop preflight script in lab/preflight for my operating system. For every failing check, explain the cause from the output and propose the smallest fix for this machine. Ask before installing, upgrading or initializing anything. Rerun the script until every check passes, then show me the summary.

## Fix failures and rerun

Read the final summary:

- **PASS:** the check succeeded.
- **FAIL:** the check failed; follow its hint.
- **SKIP:** the step was not verified, so preflight is incomplete.

1. Follow the hint for each FAIL, asking your agent or facilitator for help if needed.
   Your agent must ask you before installing, upgrading or initializing anything.
   If Dapr initialization is missing, ask for help running `dapr init` (or `dapr init --slim`, if verified for your setup).
2. Rerun the full script without check-only or skip options until every check shows PASS.
3. If your facilitator asks you to "paste your preflight output", share the final summary block in the workshop chat.
   Do not paste tokens or other secrets from detailed tool output.

## What preflight does

The script checks for a .NET 11.x SDK, Aspire CLI 17.0.1, the Node/npm versions required by the frontend, and an initialized Dapr CLI.
It uses `aspire doctor` to check that Docker or your container runtime is running, Aspire is healthy, and your HTTPS development certificate is trusted.

It downloads the container images needed by your checkout and prepares packages with `dotnet restore` and `npm ci`.
It then starts a separate temporary app session, verifies a game through the gateway, and stops the session it started.
It does not install or upgrade tools, reset Docker or touch your existing game data.

See [script details and tests](preflight/README.md) for technical details, options and cleanup limits.

## Known problems

- `aspire doctor` warns about static copies of the Aspire skills in this repository (`.claude/skills`, `.github/skills`, `.agents/skills`), and `aspire agent init` in lab 01 offers to replace them.
- If your corporate laptop blocks Docker or Dapr installation, follow the [devcontainer / Codespaces route](dev-container.md).
- In the devcontainer, certificate/cache warnings need repair even when doctor's summary has zero failed checks.
  If the certificate tooling is already installed, run the following as `vscode`, then rerun preflight:

```bash
export SSL_CERT_DIR="/usr/lib/ssl/certs:$HOME/.aspnet/dev-certs/trust"
aspire certs trust --non-interactive
aspire doctor --format Json
```

If `certutil` is missing, ask your facilitator for help or rebuild the devcontainer while keeping its named volumes.
Ask before installing `libnss3-tools`.
The devcontainer runs the same Aspire trust command at startup to refresh its trust cache; preflight still checks for partial-trust warnings.
Trust in your host browser is separate from trust inside the container.

## Finish

When the full summary shows PASS with no skipped checks, continue to [lab 01 - Run and inspect](01-run-and-inspect.md).
