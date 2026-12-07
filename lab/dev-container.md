# Dev containers

This page explains what a dev container is, how it works, and how to get the Battleship dev
container running on Windows, Linux and macOS. If you only want the short version, the
[Quick start in the README](../README.md#-quick-start) has it.

## What is a dev container?

A dev container is a development environment that runs inside a container instead of directly on
your machine. The repository describes that environment in a file,
[`.devcontainer/devcontainer.json`](../.devcontainer/devcontainer.json): which base image to use,
which tools to install, which editor extensions to load, which ports to forward and which commands
to run once the container exists. An editor that understands the
[Development Containers specification](https://containers.dev) (VS Code, Visual Studio, JetBrains
Rider, GitHub Codespaces, the `devcontainer` CLI) reads that file, builds the container, and
connects to it. You still use your own editor, but the terminal, the compilers, the debugger and
the language services run inside the container.

What that gives you:

- **One setup for everybody.** Every developer, workshop attendee and CI run gets the same SDK,
  CLI and tool versions. "It works on my machine" becomes "it works in the container".
- **A clean host.** Your machine needs Docker, an editor and Git. Nothing else is installed on it,
  not even .NET, so the project can't break other projects on your machine, and the other way
  round.
- **A fast start.** A new team member opens the repository and the environment builds itself. No
  wiki page with fifteen install steps that went out of date last month.
- **Configuration as code.** The environment lives in the repository, is reviewed in pull requests
  and changes together with the code that needs it.

The trade-offs: the first build takes a few minutes, the container uses memory and disk space, and
on Windows and macOS the container runs in a small Linux virtual machine, so file access to a
folder on the host is slower than native access.

## How it works

When you choose **Reopen in Container**, the editor goes through these steps:

1. **Image.** It pulls the base image named in `devcontainer.json`. For Battleship that is
   `mcr.microsoft.com/devcontainers/base:ubuntu-24.04`, a plain Ubuntu with a non-root `vscode`
   user.
2. **Features.** It adds the [features](https://containers.dev/features) listed in the file.
   A feature is a packaged install script for one tool, with options, such as "the .NET SDK,
   version 11.0". The exact versions are pinned in
   [`devcontainer-lock.json`](../.devcontainer/devcontainer-lock.json), so a rebuild next month
   installs the same thing.
3. **Mounts.** It starts the container with your repository folder bind-mounted into it (at
   `/workspaces/battleship`), so edits in the editor and in the container are the same files. Named
   Docker volumes are mounted next to it for state that must survive a rebuild.
4. **Lifecycle commands.** It runs the commands the file names. `postCreateCommand` runs once,
   after the container is created; `postStartCommand` runs every time the container starts.
5. **Connect.** It installs a small server in the container and connects the editor to it,
   installs the listed extensions there, and forwards the ports that processes in the container
   open, so `localhost:<port>` in your browser reaches them.

```text
 Your machine                              Dev container (Linux)
 ┌─────────────────────────┐               ┌──────────────────────────────────────────┐
 │ VS Code (UI)            │◄── remote ───►│ VS Code server + extensions              │
 │ Browser                 │◄── ports ────►│ aspire run: APIs, gateway, frontend, ... │
 │ Docker Desktop / Engine │               │ Docker engine (Docker-in-Docker)         │
 │ ~/src/battleship ───────┼── bind mount ►│ /workspaces/battleship                   │
 └─────────────────────────┘               └──────────────────────────────────────────┘
```

### The Battleship dev container

| What | How |
|---|---|
| .NET 11 SDK, Aspire CLI and the Aspire VS Code extension | `dotnet` and `aspire` features |
| A Docker engine of its own | `docker-in-docker` feature. RabbitMQ, Azurite and the Dapr containers run inside the container and answer on `localhost`, as on a developer machine. |
| Dapr CLI with `dapr init` done | `dapr-cli` feature, then `post-create.sh` |
| Node.js 24 with the npm version the frontend declares, frontend packages installed | `node` feature, then `post-create.sh` |
| GitHub CLI, OpenSpec CLI | `github-cli` feature, OpenSpec through `post-create.sh` |
| Azure CLI with Bicep, PowerShell | `azure-cli` and `powershell` features |
| Playwright with headless Chromium | `post-create.sh` |
| Claude Code and GitHub Copilot Chat | `claude-code` feature and the extension list |

The setup scripts:

- [`post-create.sh`](../.devcontainer/post-create.sh) restores the solution, installs the frontend
  packages (only again when `package-lock.json` changed), installs the OpenSpec CLI and Playwright,
  and runs `dapr init`.
- [`post-start.sh`](../.devcontainer/post-start.sh) starts the Dapr containers again (the inner
  Docker engine starts empty after a restart) and trusts the Aspire development certificate.
- [`smoke-check.sh`](../.devcontainer/smoke-check.sh) prints every tool version, checks Dapr,
  builds the solution and runs the unit tests. CI runs it to prove the container still works; you
  can run it too.

All three can run again at any time, and print the name of the step that failed.

**What survives "Rebuild Container"**: named volumes keep the AppHost user secrets, the development
certificate, the Docker data (images, and your users and games in Azurite), the Dapr runtime, the
NuGet and npm caches, the frontend packages and the change worktrees. To start from scratch, delete
the Docker volumes whose names start with `battleship-` and `dind-var-lib-docker-`.

## Get it running

Whatever your operating system, you need three things: **Docker**, **VS Code** with the Dev
Containers extension, and **Git**. Give Docker **at least 8 GB of memory** (16 GB is comfortable):
the app runs three APIs, three Dapr sidecars, RabbitMQ, Azurite and the Angular dev server at the
same time.

### Windows 10 (22H2) or Windows 11

1. Install WSL 2 from an administrator terminal, then restart:

   ```powershell
   wsl --install
   ```

   This also installs Ubuntu. Open it once from the Start menu to create your Linux user.
2. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/). In **Settings >
   General**, keep **Use the WSL 2 based engine** on. In **Settings > Resources > WSL
   integration**, turn on your Ubuntu distribution. Start Docker Desktop and leave it running.
3. Docker's memory is the memory of WSL. To raise it, create `%UserProfile%\.wslconfig` with:

   ```ini
   [wsl2]
   memory=12GB
   ```

   Then run `wsl --shutdown` and start Docker Desktop again.
4. Install [VS Code](https://code.visualstudio.com/) and the
   [Remote Development](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.vscode-remote-extensionpack)
   extension pack (it contains both Dev Containers and WSL).
5. Clone the repository **inside WSL**, not on `C:\`. A clone on the Windows drive works, but every
   build and `npm` call is several times slower through that share. In the Ubuntu terminal:

   ```bash
   git clone https://github.com/hexmasternl/battleship.git ~/src/battleship
   cd ~/src/battleship
   code .
   ```

   `code .` opens VS Code on Windows, connected to WSL.

### Linux

1. Install [Docker Engine](https://docs.docker.com/engine/install/) for your distribution (or
   Docker Desktop for Linux) and let your user run it without `sudo`:

   ```bash
   sudo usermod -aG docker "$USER"   # then log out and back in
   docker run --rm hello-world       # check: works without sudo
   ```

   Docker Engine uses the machine's memory directly, so there is no limit to raise.
2. Load the kernel's legacy NAT modules. The Docker engine *inside* the container needs them, and
   several distributions (recent Ubuntu and Fedora among them) don't load them by default. Load
   them now and at every boot:

   ```bash
   sudo modprobe -a iptable_nat ip6table_nat
   printf 'iptable_nat\nip6table_nat\n' | sudo tee /etc/modules-load.d/battleship-dind.conf
   ```

   Without them, the container build stops with
   `iptables failed: iptables --wait -t nat -N DOCKER`.
3. Install [VS Code](https://code.visualstudio.com/) and the
   [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)
   extension.
4. Clone the repository and open it:

   ```bash
   git clone https://github.com/hexmasternl/battleship.git ~/src/battleship
   cd ~/src/battleship
   code .
   ```

### macOS (Apple silicon or Intel)

1. Install [Docker Desktop for Mac](https://www.docker.com/products/docker-desktop/), the build for
   your chip. Start it and leave it running.
2. In **Settings > Resources**, set **Memory** to at least 8 GB. Keep the default file sharing
   (VirtioFS) under **Settings > General**.
3. Install [VS Code](https://code.visualstudio.com/) and the
   [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)
   extension. Run **Shell Command: Install 'code' command in PATH** from the Command Palette
   (`Cmd+Shift+P`) so `code .` works in Terminal.
4. Clone the repository anywhere under your home folder (Docker Desktop shares it by default):

   ```bash
   git clone https://github.com/hexmasternl/battleship.git ~/src/battleship
   cd ~/src/battleship
   code .
   ```

On Apple silicon the container and every image in it run natively as `arm64`; there is nothing to
configure.

> [!NOTE]
> **iPhone and iPad.** iOS and iPadOS can't run Docker, so a dev container can't run *on* them. What
> you can do is run the same `devcontainer.json` in the cloud with
> [GitHub Codespaces](https://github.com/features/codespaces) and use it from the browser. Pick a
> machine with at least 4 cores and 16 GB of memory. Codespaces is not the route this repository is
> tested with, so treat it as a fallback.

### Open the repository in the container

The same on every operating system:

1. VS Code shows *"Folder contains a Dev Container configuration file"*. Click **Reopen in
   Container**. No notification? Press `F1` (`Cmd+Shift+P` on macOS) and run **Dev Containers:
   Reopen in Container**.
2. Wait for the first build: **five to ten minutes**. Click **Show log** in the notification to
   follow it. Later starts take seconds.
3. The build is done when the setup terminal prints *"Start the app with: ... aspire run"* and the
   bottom-left corner of VS Code reads **Dev Container: Battleship**. Open a new terminal
   (`` Ctrl+` ``): you are in `/workspaces/battleship`, inside the container.
4. Optional, but a good first check (a few minutes):

   ```bash
   bash .devcontainer/smoke-check.sh
   ```

5. Sign in where you need to. Git commits use your own identity, and `git push` uses your machine's
   credentials through VS Code. The GitHub CLI and Claude Code need their own sign-in in the
   container: `gh auth login`, and `claude`.
6. Start the app:

   ```bash
   cd src/Aspire/HexMaster.Battleship.Aspire
   aspire run
   ```

   Open the dashboard link it prints, and the `frontend` endpoint, in the browser on your own
   machine.

## Good to know

- **Ports keep their number.** The frontend's configuration and the APIs' allowed origins use the
  port numbers from inside the container. VS Code keeps the number when it is free on your machine.
  If the game loads but every call fails with a CORS error, a port was moved: free it on your
  machine, or forward it by hand to the same number in the **Ports** view.
- **The browser warns once about the certificate** on the dashboard's HTTPS address. The tools in
  the container trust it, your browser doesn't. Check that the address is `localhost` and continue.
- **Worktrees belong to one side.** The change workflow creates worktrees in
  `worktrees/<change>` inside the repository; in the container that folder is a volume. Git stores absolute
  paths, so use a worktree only on the side (host or container) that created it.
- **Changed `devcontainer.json`?** VS Code offers to rebuild. Accept, or run **Dev Containers:
  Rebuild Container**. Your data stays in the volumes.
- **Something failed during setup?** The scripts print the step that failed. Run
  `bash .devcontainer/post-create.sh` again in the container terminal after fixing the cause.

More detail on testing and storage inside the container:
[Use the dev container](../docs/prerequisites.md#use-the-dev-container).
