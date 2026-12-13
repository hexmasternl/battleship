import { execFile } from 'node:child_process';
import { readFile, access, cp, lstat, mkdtemp, mkdir, chmod, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const flags = new Set(['--check-only', '--skip-images', '--skip-restore', '--skip-smoke', '--help']);

// Copy current on-disk source, not git HEAD. Never follow links back into the attendee's tree.
export async function createSnapshot(root, { tempParent } = {}) {
  if (!tempParent) {
    const preferred = path.join(tmpdir(), 'opencode');
    tempParent = await lstat(preferred).then(s => s.isDirectory() ? preferred : tmpdir()).catch(() => tmpdir());
  }
  const directory = await mkdtemp(path.join(tempParent, 'battleship-preflight-'));
  const source = path.join(directory, 'source');
  const excluded = new Set(['.git', 'node_modules', 'bin', 'obj', '.aspire', '.angular', '.cache', 'dist', 'coverage', 'TestResults', 'docs-link', '.DS_Store', '.npmrc']);
  try {
    await chmod(directory, 0o700);
    await mkdir(source);
    const filter = async file => {
      const name = path.basename(file);
      if (excluded.has(name) || name.startsWith('.env') || /^(secrets.*\.json|appsettings\..*\.local\.json)$/i.test(name) || /\.(pfx|pem|key)$/i.test(name)) return false;
      if ((await lstat(file)).isSymbolicLink()) throw new Error(`Snapshot refuses source symlink: ${path.relative(root, file)}; replace it with source or exclude it explicitly`);
      if (name.toLowerCase() === 'nuget.config' && /packageSourceCredentials/i.test(await readFile(file, 'utf8'))) throw new Error('Snapshot refuses NuGet.Config with embedded credentials; use a user-level credential provider instead');
      return true;
    };
    for (const folder of ['src', 'docs', 'lab']) await cp(path.join(root, folder), path.join(source, folder), { recursive: true, filter });
    for (const name of ['global.json', 'NuGet.Config', 'nuget.config', 'Directory.Build.props', 'Directory.Build.targets', 'Directory.Packages.props', 'GitVersion.yml']) {
      const file = path.join(root, name);
      if (await lstat(file).then(() => true).catch(() => false)) await cp(file, path.join(source, name), { filter });
    }
    await mkdir(path.join(directory, 'tmp'));
    await mkdir(path.join(directory, 'secrets'));
    return {
      directory, root: source,
      env: { ...process.env, BATTLESHIP_BUILD_ROOT: path.join(directory, 'build'),
        TMPDIR: path.join(directory, 'tmp'), TEMP: path.join(directory, 'tmp'), TMP: path.join(directory, 'tmp'),
        ASPIRE_USER_SECRETS_ID: crypto.randomUUID(), ASPIRE_SECRETS_FILE: path.join(directory, 'secrets/apphost.json') },
      remove: () => rm(directory, { recursive: true, force: true }),
    };
  } catch (error) { await rm(directory, { recursive: true, force: true }); throw error; }
}

// No shell on Unix. On Windows only npm's fixed, argument-free commands use cmd.exe.
export function command(tool, args, { cwd = repoRoot, timeout = 60000, env = process.env } = {}) {
  const windowsNpm = process.platform === 'win32' && tool === 'npm';
  return new Promise((resolve, reject) => {
    execFile(windowsNpm ? 'cmd.exe' : tool, windowsNpm ? ['/d', '/s', '/c', 'npm.cmd', ...args] : args,
      { cwd, env, timeout, maxBuffer: 8 * 1024 * 1024, windowsHide: true }, (error, stdout, stderr) => {
        if (error) {
          // Never copy raw tool output into the shareable summary: it can contain tokens/secrets.
          const failure = new Error(error.code === 'ENOENT' ? `${tool} not found on PATH` : `${tool} failed or timed out; rerun the indicated command locally for diagnostics`);
          failure.stdout = stdout;
          reject(failure);
        } else resolve(stdout);
      });
  });
}

export function jsonOutput(text) {
  // Aspire can precede its one JSON document with ANSI progress text. Do not extract nested objects.
  const clean = text.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '');
  for (let i = 0; i < clean.length; i++) {
    if ((clean[i] === '{' || clean[i] === '[') && (i === 0 || clean[i - 1] === '\n')) {
      try { return JSON.parse(clean.slice(i).trim()); } catch { /* next line */ }
    }
  }
  throw new Error('Missing or malformed JSON output; verify the pinned Aspire CLI');
}

export function engineMatches(version, range) {
  const actual = version.replace(/^v/, '').split('.').map(Number);
  const compare = (wanted) => {
    const numbers = wanted.split('.').map(Number);
    for (let i = 0; i < 3; i++) { if (actual[i] !== (numbers[i] ?? 0)) return actual[i] - (numbers[i] ?? 0); }
    return 0;
  };
  // Frontend's locked Angular engine uses caret alternatives and >=. Fail closed for new syntax.
  return range.split('||').some(part => {
    const match = part.trim().match(/^(\^|>=)(\d+\.\d+\.\d+)$/);
    if (!match) throw new Error(`Unsupported Node engine constraint ${range}; update preflight's range parser`);
    return compare(match[2]) >= 0 && (match[1] === '>=' || actual[0] === Number(match[2].split('.')[0]));
  });
}

function samePath(a, b) {
  if (typeof a !== 'string') return false;
  return process.platform === 'win32' ? path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase() : path.resolve(a) === path.resolve(b);
}

export async function smokeRequests(base, request = fetch, interrupted = () => false) {
  const url = new URL(base);
  if (url.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.username || url.password) {
    throw new Error('Gateway must be a local HTTP endpoint from aspire describe; refusing remote or credential-bearing URL');
  }
  async function api(method, route, token, body, expected) {
    if (interrupted()) throw new Error('Interrupted');
    const response = await request(new URL(route, url), {
      method, redirect: 'error', signal: AbortSignal.timeout(15000),
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (response.status !== expected) throw new Error(`${method} ${route} returned HTTP ${response.status}, expected ${expected}; inspect Aspire logs locally`);
    return response.json();
  }
  const one = await api('POST', '/users/tokens', null, { displayName: 'Preflight One' }, 201);
  const two = await api('POST', '/users/tokens', null, { displayName: 'Preflight Two' }, 201);
  if (!one.accessToken || !two.accessToken) throw new Error('Token endpoint did not issue access tokens');
  const game = await api('POST', '/games', one.accessToken, null, 201);
  if (!/^[A-Z0-9]+$/.test(game.gameCode ?? '')) throw new Error('Create game returned no valid gameCode');
  const route = `/games/${encodeURIComponent(game.gameCode)}`;
  await api('POST', `${route}/join`, two.accessToken, null, 200);
  // Two real players eliminate bot timing. The server randomly chooses the first turn.
  for (const token of [one.accessToken, two.accessToken]) {
    for (const [row, kind] of ['carrier', 'battleship', 'cruiser', 'submarine', 'destroyer'].entries()) {
      await api('PUT', `${route}/ships/${kind}`, token, { column: 0, row, orientation: 'horizontal' }, 200);
    }
    await api('POST', `${route}/ready`, token, null, 200);
  }
  const view = await api('GET', route, one.accessToken, null, 200);
  if (typeof view.me?.hasTurn !== 'boolean' || typeof view.opponent?.hasTurn !== 'boolean' || view.me.hasTurn === view.opponent.hasTurn) {
    throw new Error('Started game does not identify exactly one player with the turn');
  }
  const shot = await api('POST', `${route}/shots`, view.me.hasTurn ? one.accessToken : two.accessToken, { column: 0, row: 0 }, 200);
  if (typeof shot.hit !== 'boolean') throw new Error('Fire shot returned no hit result');
}

export async function runPreflight({ root = repoRoot, args = [], run = command, read = readFile,
  exists = async file => { try { await access(file); return true; } catch { return false; } },
  home = homedir(), nodeVersion = process.version, request = fetch, output = console.log,
  interrupted = () => false, snapshotFactory = createSnapshot } = {}) {
  for (const arg of args) if (!flags.has(arg)) throw new Error(`Unknown option: ${arg}`);
  if (args.includes('--help')) {
    output('Usage: preflight.sh [--check-only] [--skip-images] [--skip-restore] [--skip-smoke]\nDefault: checks, restores, image pulls, isolated gateway smoke, owned AppHost stop.\nCheck-only: no restores, pulls or AppHost lifecycle. No tools are installed or initialized.');
    return 0;
  }
  const results = [];
  const record = (status, name, detail) => {
    results.push({ status, name, detail });
    output(`${status} ${name}: ${detail}`);
  };
  async function check(name, hint, action, cleanup = false) {
    try {
      if (interrupted() && !cleanup) throw new Error('Interrupted');
      record('PASS', name, await action()); return true;
    } catch (error) { record('FAIL', name, `${error.message}. Hint: ${hint}`); return false; }
  }
  const load = async file => JSON.parse(await read(path.join(root, file), 'utf8'));
  const apphost = path.join(root, 'src/Aspire/HexMaster.Battleship.Aspire/HexMaster.Battleship.Aspire.AppHost/HexMaster.Battleship.Aspire.AppHost.csproj');
  const xml = await read(apphost, 'utf8');
  const aspireSdkVersion = xml.match(/Sdk="Aspire\.AppHost\.Sdk\/([^"]+)"/)?.[1];
  const sdkMajor = xml.match(/<TargetFramework>net(\d+)\.0<\/TargetFramework>/)?.[1];
  if (!aspireSdkVersion || !sdkMajor) throw new Error('Cannot read SDK pins from the AppHost project');
  const aspireConfig = await load('src/Aspire/HexMaster.Battleship.Aspire/aspire.config.json');
  if (aspireConfig.sdk?.version !== aspireSdkVersion) throw new Error('Aspire config and AppHost SDK versions disagree; align the repository pins');
  // Different products, deliberately one aligned repository release rather than independent pins.
  const requiredCliVersion = aspireSdkVersion;
  const frontend = await load('src/Frontend/package.json');
  const lock = await load('src/Frontend/package-lock.json');
  const nodeRange = lock.packages['node_modules/@angular/cli']?.engines?.node;
  if (!nodeRange || !/^npm@/.test(frontend.packageManager)) throw new Error('Frontend version requirements are missing');
  const invoke = (tool, argv, options = {}) => run(tool, argv, { cwd: root, ...options });
  const sdk = await check('.NET SDK', `Install .NET ${sdkMajor} SDK with approval; dotnet --list-sdks`, async () => {
    const versions = await invoke('dotnet', ['--list-sdks']);
    if (!versions.split('\n').some(line => line.startsWith(`${sdkMajor}.`))) throw new Error(`No ${sdkMajor}.x SDK installed`);
    // Ensure the SDK actually selected from this checkout is usable, not just present elsewhere.
    const selected = (await invoke('dotnet', ['--version'])).trim();
    if (!selected.startsWith(`${sdkMajor}.`)) throw new Error(`Checkout selects SDK ${selected}, not ${sdkMajor}.x`);
    return selected;
  });
  const cli = await check('Aspire CLI', `Use Aspire CLI ${requiredCliVersion}; repository policy aligns CLI, SDK and packages, not every doctor's latest suggestion`, async () => {
    const installed = (await invoke('aspire', ['--version'])).trim().split('+')[0];
    if (installed !== requiredCliVersion) throw new Error(`Expected ${requiredCliVersion}; found ${installed}`);
    return installed;
  });
  let doctor;
  try { doctor = jsonOutput(await invoke('aspire', ['doctor', '--format', 'Json', '--non-interactive'], { timeout: 120000 })); }
  catch (error) {
    // Doctor returns nonzero for failed checks, but its JSON still describes the healthy ones.
    try { doctor = jsonOutput(error.stdout ?? ''); }
    catch { doctor = { error }; }
  }
  const doctorCheck = (name, predicate, hint, requiredName) => check(name, hint, async () => {
    if (doctor.error) throw doctor.error;
    if (requiredName && !doctor.checks?.some(c => c.name === requiredName)) throw new Error(`Doctor did not report ${requiredName}`);
    const checks = doctor.checks?.filter(predicate) ?? [];
    if (!checks.length) throw new Error('Doctor did not report the required check');
    if (checks.some(c => c.status !== 'pass')) throw new Error(checks.map(c => c.message).join('; '));
    return checks.map(c => c.message).join('; ');
  });
  const containers = await doctorCheck('Container runtime', c => c.category === 'container', 'Start your container runtime, then rerun aspire doctor --format Json');
  // Aspire 17 collapses two successful probes into dcp-connection; otherwise reports each probe.
  // A working ephemeral DCP is distinct from the developer certificate's trust/exportability.
  const dcp = await doctorCheck('Aspire orchestrator', c => ['dcp-connection', 'dcp-bundle', 'dcp-ephemeral-certificate'].includes(c.name), 'Rerun aspire doctor --format Json; ask the facilitator about DCP bundle/ephemeral connection failures');
  const certificateCheck = c => c.name === 'dev-certs' || c.name.startsWith('dev-certs-') || c.name === 'dcp-developer-certificate';
  const cert = await doctorCheck('HTTPS certificate', certificateCheck, 'Run aspire certs trust in an interactive terminal, then rerun preflight. In the devcontainer ensure SSL_CERT_DIR includes the trust directory and libnss3-tools is installed; preflight never changes trust', 'dev-certs');
  for (const c of doctor.checks ?? []) if (c.status !== 'pass' && c.category !== 'container' && !['dcp-connection', 'dcp-bundle', 'dcp-ephemeral-certificate'].includes(c.name) && !certificateCheck(c)) {
    output(`NOTE doctor ${c.name}: ${c.message}`);
  }
  const dapr = await check('Dapr', 'Install the Dapr CLI with approval and run dapr init with approval; no initialization is performed here', async () => {
    const filename = process.platform === 'win32' ? 'dapr.exe' : 'dapr';
    const runtime = path.join(home, '.dapr/bin', process.platform === 'win32' ? 'daprd.exe' : 'daprd');
    // Mirror the AppHost search locations, including a CLI installed outside PATH.
    const candidates = process.platform === 'win32' ? [path.join(process.env.SystemDrive ?? 'C:', 'dapr', filename)] : [path.join(home, 'dapr', filename), '/usr/local/bin/dapr', '/usr/bin/dapr'];
    let tool = 'dapr';
    for (const candidate of candidates) if (await exists(candidate)) { tool = candidate; break; }
    await invoke(tool, ['--version']);
    if (!await exists(runtime)) throw new Error(`Dapr runtime missing: ${runtime}`);
    return 'CLI and ~/.dapr/bin runtime present (same prerequisite as AppHost)';
  });
  const node = await check('Node/npm', `Node ${nodeRange}; ${frontend.packageManager}; install or switch versions only with approval`, async () => {
    if (!engineMatches(nodeVersion, nodeRange)) throw new Error(`Node ${nodeVersion} does not meet ${nodeRange}`);
    const npm = (await invoke('npm', ['--version'])).trim();
    if (npm !== frontend.packageManager.slice(4)) throw new Error(`Expected ${frontend.packageManager}; found npm@${npm}`);
    return `${nodeVersion}; npm@${npm}`;
  });
  const checkOnly = args.includes('--check-only');
  let snapshot, owned, startAttempted = false;
  let targetApphost = apphost;
  let safe = false;
  const preparationEnabled = !['--skip-restore', '--skip-images', '--skip-smoke'].every(flag => args.includes(flag));
  if (!checkOnly && preparationEnabled && cli && (sdk || node)) safe = await check('Source snapshot', 'Check temporary disk space and source symlinks; no original AppHost is launched', async () => {
    snapshot = await snapshotFactory(root);
    targetApphost = path.join(snapshot.root, path.relative(root, apphost));
    if (samePath(targetApphost, apphost)) throw new Error('Snapshot must have a different AppHost path');
    return 'Private current-source snapshot with a unique AppHost path and build root';
  });
  const preparationRoot = snapshot?.root ?? root;
  const prepared = (tool, argv, options = {}) => run(tool, argv, { cwd: preparationRoot, env: snapshot?.env, ...options });
  const sessions = async () => {
    const data = jsonOutput(await prepared('aspire', ['ps', '--format', 'Json', '--non-interactive']));
    if (!Array.isArray(data)) throw new Error('Unexpected aspire ps JSON schema');
    return data.filter(s => samePath(s.appHostPath, targetApphost));
  };
  const skip = (flag, name, ready) => {
    if (checkOnly || args.includes(flag)) { record('SKIP', name, 'Explicitly disabled; not verified'); return true; }
    if (!ready || interrupted()) { record('SKIP', name, 'Blocked by failed prerequisites or interruption; not verified'); return true; }
    return false;
  };
  let restored = true;
  if (!skip('--skip-restore', '.NET restore', sdk && safe)) restored = await check('.NET restore', 'dotnet restore src/Battleship.slnx; check NuGet access', async () => {
    await prepared('dotnet', ['restore', path.join(preparationRoot, 'src/Battleship.slnx')], { timeout: 600000 }); return 'Snapshot solution restored';
  });
  let npmRestored = true;
  if (!skip('--skip-restore', 'Frontend restore', node && safe)) npmRestored = await check('Frontend restore', 'cd src/Frontend and npm ci; check registry access', async () => {
    await prepared('npm', ['ci'], { cwd: path.join(preparationRoot, 'src/Frontend'), timeout: 600000 }); return 'Snapshot npm ci complete';
  });
  let pulled = true;
  if (!skip('--skip-images', 'Images', sdk && dapr && containers && safe && restored)) pulled = await check('Images', 'Use the Docker/Podman CLI reported by doctor (install only with approval); check registry access and the image-model command in lab/preflight/README.md', async () => {
    const runtime = doctor.checks?.find(c => c.category === 'container' && c.status === 'pass' && ['docker', 'podman'].includes(c.name))?.name;
    if (!runtime) throw new Error('Doctor did not identify a supported Docker/Podman pull runtime');
    const data = jsonOutput(await prepared('dotnet', ['run', '--project', path.join(preparationRoot, 'lab/preflight/image-model/ImageModel.csproj'), `-p:AspireVersion=${aspireSdkVersion}`], { timeout: 600000 }));
    if (!Array.isArray(data.images) || !data.images.length) throw new Error('AppHost model reported no images');
    const images = [...new Set(data.images.map(item => item.image))];
    for (const image of images) {
      if (typeof image !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._/:@-]+$/.test(image)) throw new Error('Invalid container image in AppHost model');
      output(`Preparing image ${image}`);
      await prepared(runtime, ['pull', image], { timeout: 600000 });
    }
    return `Pulled actual run-mode model images: ${images.join(', ')}; PostgreSQL/Redis included only when present in the model`;
  });
  const cleanup = async () => {
    if (!snapshot) return;
    let removable = !startAttempted;
    if (owned) removable = await check('Owned AppHost cleanup', `aspire stop --apphost "${targetApphost}" --pid ${owned.appHostPid} --non-interactive; never --all or --force`, async () => {
      await prepared('aspire', ['stop', '--apphost', targetApphost, '--pid', String(owned.appHostPid), '--non-interactive'], { timeout: 60000 });
      if ((await sessions()).length) throw new Error('Snapshot still has a running AppHost; retaining source');
      return 'Stopped only the AppHost PID returned by this invocation';
    }, true);
    if (removable) await check('Snapshot cleanup', `Remove only the private snapshot ${snapshot.directory} after verifying it is not in use`, async () => {
      await snapshot.remove(); return 'Removed only this invocation\'s temporary source/build/secrets directory';
    }, true);
    else record('FAIL', 'Snapshot retained', `Startup identity or shutdown is unverified; source retained at ${snapshot.directory}. Inspect aspire ps yourself before removing it; no other session was targeted`);
  };
  try {
    if (!skip('--skip-smoke', 'Gateway smoke', sdk && cli && containers && dcp && cert && dapr && node && safe && restored && npmRestored && pulled)) {
      await check('Gateway smoke', 'Inspect aspire logs/describe for the exact AppHost; do not stop other sessions', async () => {
        if ((await sessions()).length) throw new Error('A session started meanwhile; refusing to start');
        let text;
        try {
          startAttempted = true;
          text = await prepared('aspire', ['start', '--apphost', targetApphost, '--isolated', '--format', 'Json', '--non-interactive', '--', `--AppHostSha=${crypto.randomUUID().replaceAll('-', '')}`], { timeout: 600000 });
        } catch (error) {
          // A failed start may still return an exact launch identity. Capture it for cleanup.
          text = error.stdout ?? '';
          try { const data = jsonOutput(text); if (samePath(data.appHostPath, targetApphost) && Number.isSafeInteger(data.appHostPid) && data.appHostPid > 0) owned = data; } catch { /* no proven ownership */ }
          throw new Error('Aspire start failed or timed out; if no launch identity was returned, inspect aspire ps yourself (script will not guess ownership)');
        }
        const data = jsonOutput(text);
        if (!samePath(data.appHostPath, targetApphost) || !Number.isSafeInteger(data.appHostPid) || data.appHostPid <= 0) throw new Error('Start returned no valid exact AppHost identity; inspect aspire ps manually');
        owned = data;
        if (interrupted()) throw new Error('Interrupted after start');
        const current = await sessions();
        if (current.length !== 1 || current[0].appHostPid !== owned.appHostPid) throw new Error('Ambiguous AppHost sessions; refusing resource access');
        await prepared('aspire', ['wait', 'gateway', '--apphost', targetApphost, '--timeout', '180', '--non-interactive'], { timeout: 200000 });
        const description = jsonOutput(await prepared('aspire', ['describe', 'gateway', '--apphost', targetApphost, '--format', 'Json', '--non-interactive']));
        const gateway = description.resources?.find(r => r.name === 'gateway' || r.displayName === 'gateway');
        const endpoint = gateway?.urls?.find(u => !u.isInternal && u.name === 'http')?.url;
        if (!endpoint) throw new Error('No HTTP gateway URL in aspire describe');
        const beforeRequests = await sessions();
        if (beforeRequests.length !== 1 || beforeRequests[0].appHostPid !== owned.appHostPid) throw new Error('AppHost identity changed before HTTP smoke; refusing requests');
        await smokeRequests(endpoint, request, interrupted);
        return 'Two users, authenticated game, joined fleets, ready and a successful shot through gateway';
      });
    }
  } finally { await cleanup(); }
  if (interrupted()) record('FAIL', 'Interrupted', 'Preflight interrupted; owned-session cleanup attempted');
  output('\n--- Copy this preflight summary ---');
  for (const result of results) output(`${result.status} ${result.name}${result.status === 'FAIL' ? `: ${result.detail}` : ''}`);
  const failures = results.filter(r => r.status === 'FAIL').length;
  const skips = results.filter(r => r.status === 'SKIP').length;
  output(`Preflight: ${failures ? 'FAIL' : skips ? 'INCOMPLETE' : 'PASS'} (${failures} failures, ${skips} skips).`);
  output('--- End summary ---');
  return failures ? 1 : 0;
}

if (process.argv[1] && samePath(process.argv[1], fileURLToPath(import.meta.url))) {
  let interrupted = false;
  // Keep awaiting a detached start to capture its identity, then stop only that PID in finally.
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { interrupted = true; });
  runPreflight({ args: process.argv.slice(2), interrupted: () => interrupted })
    .then(code => { process.exitCode = interrupted ? 130 : code; })
    .catch(error => { console.error(`FAIL Preflight: ${error.message}`); process.exitCode = 1; });
}
