import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm, readFile, access, symlink, stat, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { command, createSnapshot, engineMatches, jsonOutput, repoRoot, runPreflight, smokeRequests } from './preflight.mjs';

const apphost = path.join(repoRoot, 'src/Aspire/HexMaster.Battleship.Aspire/HexMaster.Battleship.Aspire.AppHost/HexMaster.Battleship.Aspire.AppHost.csproj');
const alignedAspireVersion = JSON.parse(await readFile(path.join(repoRoot, 'src/Aspire/HexMaster.Battleship.Aspire/aspire.config.json'), 'utf8')).sdk.version;
const reportedDoctor = JSON.parse(await readFile(path.join(repoRoot, 'lab/preflight/fixtures/doctor-devcontainer-17.0.1.json'), 'utf8'));
const snapshotRoot = path.join(tmpdir(), 'mock-private-preflight/source');
const snapshotApphost = path.join(snapshotRoot, path.relative(repoRoot, apphost));
function fixture(overrides = {}) {
  const calls = [], lines = [];
  const otherSessions = [], implicitStops = [];
  let running = false;
  const pid = 24680;
  const doctor = { checks: [
    { category: 'container', name: 'docker', status: 'pass', message: 'Docker running' },
    { category: 'aspire', name: 'dcp-connection', status: 'pass', message: 'DCP healthy' },
    { category: 'environment', name: 'dev-certs', status: 'pass', message: 'Certificate trusted' },
  ] };
  const run = async (tool, args, options) => {
    calls.push({ tool, args, options });
    const custom = await overrides.command?.(tool, args, options, { running, doctor });
    if (custom !== undefined) return custom;
    if (tool === 'dotnet' && args[0] === '--list-sdks') return '11.0.100 [/dotnet/sdk]\n';
    if (tool === 'dotnet' && args[0] === '--version') return '11.0.100';
    if (tool === 'dotnet' && args[0] === 'restore') return '';
    if (tool === 'dotnet' && args[0] === 'run') return JSON.stringify({ images: [
      { name: 'messaging', image: 'docker.io/library/rabbitmq:4-management' },
      { name: 'storage', image: 'mcr.microsoft.com/azure-storage/azurite:3' },
      { name: 'gateway', image: 'mcr.microsoft.com/dotnet/yarp:17' },
    ] });
    if (tool === 'npm') return args[0] === '--version' ? '12.2.0' : '';
    if (tool.endsWith('dapr')) return 'Dapr CLI';
    if (tool === 'docker' && args[0] === 'pull') return '';
    if (tool === 'aspire') {
      if (args[0] === '--version') return `${alignedAspireVersion}+commit`;
      if (args[0] === 'doctor') return `Checking...\n${JSON.stringify(doctor)}`;
      if (args[0] === 'ps') return JSON.stringify([...otherSessions, ...(running ? [{ appHostPath: snapshotApphost, appHostPid: pid }] : [])]);
      if (args[0] === 'start') {
        // Pinned Aspire 17 implicitly stops every same-path session, even with --isolated.
        const target = args[args.indexOf('--apphost') + 1];
        for (const session of otherSessions) if (session.appHostPath === target) implicitStops.push(session.appHostPid);
        running = true; overrides.onStart?.();
        return JSON.stringify({ appHostPath: target, appHostPid: pid, dashboardUrl: 'http://localhost/login?t=DO-NOT-PRINT' });
      }
      if (args[0] === 'wait') return '';
      if (args[0] === 'describe') return JSON.stringify({ resources: [{ name: 'gateway', urls: [{ name: 'http', url: 'http://localhost:18080' }] }] });
      if (args[0] === 'stop') { running = false; return ''; }
    }
    throw new Error(`Unexpected mock invocation ${tool} ${args.join(' ')}`);
  };
  let tokens = 0;
  const request = async (url, options) => {
    calls.push({ url: url.href, options });
    const custom = await overrides.request?.(url, options);
    if (custom) return custom;
    let status = 200, body = {};
    if (url.pathname === '/users/tokens') { status = 201; body = { accessToken: `secret-token-${++tokens}` }; }
    else if (url.pathname === '/games') { status = 201; body = { gameCode: 'A1B2C3D4' }; }
    else if (options.method === 'GET') body = { me: { hasTurn: false }, opponent: { hasTurn: true } };
    else if (url.pathname.endsWith('/shots')) body = { hit: true };
    return { status, json: async () => body };
  };
  return { calls, lines, otherSessions, implicitStops, options: { run, request, exists: async () => true, nodeVersion: 'v26.0.0', output: line => lines.push(line),
    snapshotFactory: async () => ({ root: snapshotRoot, directory: path.dirname(snapshotRoot), env: { BATTLESHIP_BUILD_ROOT: path.join(path.dirname(snapshotRoot), 'build') }, remove: async () => { calls.push({ snapshotRemoved: true }); } }), ...overrides.options } };
}

test('full success: pinned checks, real request contract, exact images and PID cleanup', async () => {
  const f = fixture();
  assert.equal(await runPreflight(f.options), 0);
  assert.match(f.lines.join('\n'), /Preflight: PASS/);
  assert.equal(f.calls.filter(c => c.tool === 'docker').length, 3);
  const start = f.calls.find(c => c.args?.[0] === 'start');
  assert.ok(start.args.includes('--isolated'));
  assert.ok(start.args.some(a => /^--AppHostSha=[a-f0-9]{32}$/.test(a)));
  const stop = f.calls.find(c => c.args?.[0] === 'stop');
  assert.deepEqual(stop.args, ['stop', '--apphost', snapshotApphost, '--pid', '24680', '--non-interactive']);
  assert.ok(!f.calls.some(c => c.args?.includes(apphost)));
  assert.ok(f.calls.find(c => c.args?.[0] === 'restore').args[1].startsWith(snapshotRoot));
  assert.equal(start.options.env.BATTLESHIP_BUILD_ROOT, path.join(path.dirname(snapshotRoot), 'build'));
  assert.ok(f.calls.find(c => c.tool === 'dotnet' && c.args?.[0] === 'run').args.includes(`-p:AspireVersion=${alignedAspireVersion}`));
  assert.ok(f.calls.some(c => c.snapshotRemoved));
  const shot = f.calls.find(c => c.url?.endsWith('/shots'));
  assert.equal(shot.options.headers.Authorization, 'Bearer secret-token-2');
  assert.equal(f.calls.filter(c => c.url?.includes('/ships/')).length, 10);
  assert.ok(!f.lines.join('\n').includes('secret-token'));
  assert.ok(!f.lines.join('\n').includes('DO-NOT-PRINT'));
  assert.ok(f.calls.every(c => !c.args?.some(a => ['--all', '--force', 'install', 'init', 'uninstall', 'reset'].includes(a))));
});

test('repository Aspire SDK, package, CLI and devcontainer strategy remain aligned', async () => {
  assert.equal(alignedAspireVersion, '17.0.1');
  const xml = await readFile(apphost, 'utf8');
  assert.ok(xml.includes(`Aspire.AppHost.Sdk/${alignedAspireVersion}`));
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && !['bin', 'obj', 'node_modules'].includes(entry.name)) await inspect(path.join(directory, entry.name));
      else if (entry.isFile() && entry.name.endsWith('.csproj')) {
        const project = await readFile(path.join(directory, entry.name), 'utf8');
        for (const match of project.matchAll(/PackageReference Include="Aspire\.[^"]+" Version="([^"]+)"/g)) assert.equal(match[1], alignedAspireVersion, entry.name);
      }
    }
  }
  await inspect(path.join(repoRoot, 'src'));
  const config = JSON.parse((await readFile(path.join(repoRoot, '.devcontainer/devcontainer.json'), 'utf8')).replace(/^\s*\/\/.*$/gm, ''));
  const feature = config.features['ghcr.io/microsoft/aspire-devcontainer-feature/aspire:3'];
  assert.deepEqual(feature, { installCli: false }, 'validated feature schema has no version option');
  assert.equal(config.containerEnv.SSL_CERT_DIR, '/usr/lib/ssl/certs:/home/vscode/.aspnet/dev-certs/trust');
  assert.equal(config.remoteEnv.SSL_CERT_DIR, undefined, 'trust environment must not be editor-only');
  const setup = await readFile(path.join(repoRoot, '.devcontainer/post-create.sh'), 'utf8');
  assert.match(setup, /aspire\.config\.json'\)\.sdk\.version/);
  assert.match(setup, /bash -s -- --version "\$aspire_wanted"/);
  assert.match(setup, /apt-get install -y --no-install-recommends libnss3-tools/);
  assert.match(await readFile(path.join(repoRoot, '.devcontainer/post-start.sh'), 'utf8'), /aspire certs trust --non-interactive/);
});

test('mocked check-only wrapper accepts CLI 17.0.1 and rejects 17.0.0', { skip: process.platform === 'win32' }, async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'preflight-cli-wrapper-test-'));
  try {
    const bin = path.join(dir, 'bin');
    const home = path.join(dir, 'home');
    await mkdir(bin);
    await mkdir(path.join(home, '.dapr/bin'), { recursive: true });
    await writeFile(path.join(home, '.dapr/bin/daprd'), 'mock runtime');
    const frontend = JSON.parse(await readFile(path.join(repoRoot, 'src/Frontend/package.json'), 'utf8'));
    const doctor = JSON.stringify({ checks: reportedDoctor.checks.map(c => c.name === 'aspire-skill-sources' ? c : { ...c, status: 'pass' }) });
    for (const [tool, script] of Object.entries({ dotnet: 'echo "11.0.100 [mock SDK]"', npm: `echo '${frontend.packageManager.slice(4)}'`, dapr: 'echo mock-Dapr' })) {
      await writeFile(path.join(bin, tool), `#!/bin/bash\n${tool === 'dotnet' ? 'if [ "$1" = "--version" ]; then echo 11.0.100; else ' + script + '; fi' : script}\n`, { mode: 0o700 });
    }
    for (const [version, brokenTrust] of [['17.0.1', false], ['17.0.0', false], ['17.0.1', true]]) {
      await writeFile(path.join(bin, 'aspire'), `#!/bin/bash\nif [ "$1" = "--version" ]; then echo '${version}+mock'; else echo '${brokenTrust ? JSON.stringify(reportedDoctor) : doctor}'; fi\n`, { mode: 0o700 });
      const result = await new Promise((resolve, reject) => {
        const child = spawn('/bin/bash', [path.join(repoRoot, 'lab/preflight/preflight.sh'), '--check-only'], { cwd: dir, env: { ...process.env, HOME: home, PATH: bin + path.delimiter + process.env.PATH } });
        let text = ''; child.stdout.on('data', chunk => text += chunk); child.on('error', reject); child.on('close', code => resolve({ code, text }));
      });
      assert.equal(result.code, version === alignedAspireVersion && !brokenTrust ? 0 : 1, result.text);
      assert.match(result.text, version === alignedAspireVersion ? /PASS Aspire CLI: 17\.0\.1/ : /FAIL Aspire CLI: Expected 17\.0\.1; found 17\.0\.0/);
      assert.ok(!result.text.includes('PASS Gateway smoke'));
      if (brokenTrust) {
        assert.match(result.text, /PASS Aspire orchestrator/);
        assert.match(result.text, /FAIL HTTPS certificate/);
        assert.match(result.text, /NOTE doctor aspire-skill-sources/);
      }
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('missing prerequisites produce hints and nonzero; no expensive work', async () => {
  const f = fixture({ command(tool) { if (['dotnet', 'aspire', 'npm'].includes(tool) || tool.endsWith('dapr')) throw new Error(`${tool} not found on PATH`); } });
  assert.equal(await runPreflight(f.options), 1);
  assert.match(f.lines.join('\n'), /Hint:/);
  assert.ok(!f.calls.some(c => ['start', 'stop', 'ci', 'pull', 'restore'].includes(c.args?.[0])));
});

test('failed doctor checks block smoke; warnings unrelated to health stay notes', async () => {
  const f = fixture({ command(tool, args, options, { doctor }) {
    if (args[0] === 'doctor') return JSON.stringify({ checks: [...doctor.checks.map(c => c.name === 'docker' ? { ...c, status: 'warning' } : c), { category: 'environment', name: 'aspire-skill-sources', status: 'warning', message: 'Static copies' }] });
  }, options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 1);
  assert.match(f.lines.join('\n'), /FAIL Container runtime/);
  assert.match(f.lines.join('\n'), /NOTE doctor aspire-skill-sources/);
});

test('reported Aspire 17.0.1 split DCP checks pass orchestration but fail real certificate prerequisites', async () => {
  const f = fixture({ command(tool, args) { if (args[0] === 'doctor') return JSON.stringify(reportedDoctor); }, options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 1);
  assert.match(f.lines.join('\n'), /PASS Aspire orchestrator: DCP connection with an ephemeral certificate succeeded/);
  assert.match(f.lines.join('\n'), /FAIL HTTPS certificate:.*partially trusted.*OpenSSL trust cache.*certutil.*exportable/);
  assert.match(f.lines.join('\n'), /NOTE doctor aspire-skill-sources/);
  assert.ok(!f.lines.join('\n').includes('Doctor did not report the required check'));
});

test('repaired split DCP/certificate checks pass while static skill copies remain informative', async () => {
  const repaired = { checks: reportedDoctor.checks.map(c => c.name === 'aspire-skill-sources' ? c : { ...c, status: 'pass' }) };
  const f = fixture({ command(tool, args) { if (args[0] === 'doctor') return JSON.stringify(repaired); }, options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 0);
  assert.match(f.lines.join('\n'), /PASS HTTPS certificate/);
  assert.match(f.lines.join('\n'), /NOTE doctor aspire-skill-sources/);
});

test('OpenSSL cache warning fails certificate check even when main certificate check passes', async () => {
  const f = fixture({ command(tool, args, options, { doctor }) { if (args[0] === 'doctor') return JSON.stringify({ checks: [...doctor.checks, reportedDoctor.checks.find(c => c.name === 'dev-certs-openssl-cache')] }); }, options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 1);
  assert.match(f.lines.join('\n'), /FAIL HTTPS certificate:.*OpenSSL trust cache/);
});

test('failed ephemeral DCP probe is not hidden by a successful developer-certificate probe', async () => {
  const failed = { checks: reportedDoctor.checks.map(c => ({ ...c, status: c.name === 'dcp-ephemeral-certificate' ? 'fail' : 'pass' })) };
  const f = fixture({ command(tool, args) { if (args[0] === 'doctor') return JSON.stringify(failed); }, options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 1);
  assert.match(f.lines.join('\n'), /FAIL Aspire orchestrator/);
});

test('rejected doctor command preserves failed DCP JSON and unrelated healthy checks without leaking raw output', async () => {
  const f = fixture({ command(tool, args, options, { doctor }) {
    if (args[0] === 'doctor') {
      const error = new Error('aspire failed or timed out; rerun locally');
      error.stdout = 'raw diagnostic SECRET-TOKEN\n' + JSON.stringify({ checks: doctor.checks.map(c => c.name === 'dcp-connection' ? { ...c, status: 'fail', message: 'DCP connection failed' } : c) });
      throw error;
    }
  }, options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 1);
  const output = f.lines.join('\n');
  assert.match(output, /FAIL Aspire orchestrator: DCP connection failed/);
  assert.match(output, /PASS Container runtime/);
  assert.match(output, /PASS HTTPS certificate/);
  assert.ok(!output.includes('SECRET-TOKEN'));
  assert.ok(!output.includes('raw diagnostic'));
});

test('rejected doctor command with malformed stdout keeps the safe original error', async () => {
  const f = fixture({ command(tool, args) {
    if (args[0] === 'doctor') {
      const error = new Error('aspire failed or timed out; rerun locally');
      error.stdout = 'SECRET-TOKEN\n{"checks":';
      throw error;
    }
  }, options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 1);
  const output = f.lines.join('\n');
  assert.match(output, /FAIL Aspire orchestrator: aspire failed or timed out; rerun locally/);
  assert.match(output, /FAIL Container runtime: aspire failed or timed out; rerun locally/);
  assert.ok(!output.includes('SECRET-TOKEN'));
  assert.ok(!output.includes('{"checks":'));
});

test('check-only never performs restores, pulls or any lifecycle action', async () => {
  const f = fixture({ options: { args: ['--check-only'] } });
  assert.equal(await runPreflight(f.options), 0);
  assert.match(f.lines.join('\n'), /Preflight: INCOMPLETE/);
  assert.ok(!f.calls.some(c => ['start', 'stop', 'ci', 'pull', 'restore', 'run'].includes(c.args?.[0])));
});

test('Aspire 17 implicit launcher stop cannot affect existing or raced original-checkout sessions', async () => {
  const control = fixture();
  control.otherSessions.push({ appHostPath: apphost, appHostPid: 999 });
  await control.options.run('aspire', ['start', '--apphost', apphost, '--isolated'], {});
  assert.deepEqual(control.implicitStops, [999], 'negative control reproduces the pinned launcher hazard');
  let f;
  f = fixture({ command(tool, args) {
    if (args[0] === 'start') f.otherSessions.push({ appHostPath: apphost, appHostPid: 998, controller: 'editor' });
  } });
  f.otherSessions.push({ appHostPath: apphost, appHostPid: 999, controller: 'manual' });
  assert.equal(await runPreflight(f.options), 0);
  assert.deepEqual(f.implicitStops, []);
  assert.equal(f.otherSessions.length, 2);
  assert.ok(f.calls.filter(c => ['start', 'stop'].includes(c.args?.[0])).every(c => c.args.includes(snapshotApphost)));
});

for (const stage of ['wait', 'describe']) test(`failure in ${stage} still stops only the owned PID`, async () => {
  const f = fixture({ command(tool, args) { if (args[0] === stage) throw new Error('mock resource failure'); } });
  assert.equal(await runPreflight(f.options), 1);
  assert.equal(f.calls.filter(c => c.args?.[0] === 'stop').length, 1);
});

test('failed HTTP smoke cleans up, does not print response credentials', async () => {
  const f = fixture({ request() { return { status: 401, json: async () => ({ secret: 'SECRET' }) }; } });
  assert.equal(await runPreflight(f.options), 1);
  assert.equal(f.calls.filter(c => c.args?.[0] === 'stop').length, 1);
  assert.ok(!f.lines.join('\n').includes('SECRET'));
});

test('interrupt immediately after start still runs cleanup', async () => {
  let interrupted = false;
  const f = fixture({ onStart() { interrupted = true; }, options: { interrupted: () => interrupted } });
  assert.equal(await runPreflight(f.options), 1);
  assert.equal(f.calls.filter(c => c.args?.[0] === 'stop').length, 1);
  assert.match(f.lines.join('\n'), /PASS Owned AppHost cleanup/);
});

test('failed start with a proven PID cleans up; unknown ownership stops nothing', async () => {
  for (const identity of [true, false]) {
    const f = fixture({ command(tool, args) { if (args[0] === 'start') { const error = new Error('start failed'); error.stdout = identity ? JSON.stringify({ appHostPath: snapshotApphost, appHostPid: 24680 }) : ''; throw error; } } });
    assert.equal(await runPreflight(f.options), 1);
    assert.equal(f.calls.filter(c => c.args?.[0] === 'stop').length, identity ? 1 : 0);
    assert.equal(f.calls.some(c => c.snapshotRemoved), identity);
  }
});

test('cleanup failure makes otherwise successful preflight fail', async () => {
  const f = fixture({ command(tool, args) { if (args[0] === 'stop') throw new Error('stop failed'); } });
  assert.equal(await runPreflight(f.options), 1);
  assert.match(f.lines.join('\n'), /FAIL Owned AppHost cleanup/);
  assert.ok(!f.calls.some(c => c.snapshotRemoved));
  assert.match(f.lines.join('\n'), /Snapshot retained/);
});

test('concurrent sibling session prevents API access but cleanup remains PID-targeted', async () => {
  const f = fixture({ command(tool, args, options, { running }) {
    if (args[0] === 'ps' && running) return JSON.stringify([{ appHostPath: snapshotApphost, appHostPid: 24680 }, { appHostPath: snapshotApphost, appHostPid: 999 }]);
  } });
  assert.equal(await runPreflight(f.options), 1);
  assert.ok(!f.calls.some(c => c.url));
  assert.ok(f.calls.find(c => c.args?.[0] === 'stop').args.includes('24680'));
});

test('engine ranges follow locked Angular requirements; unknown syntax fails closed', () => {
  assert.equal(engineMatches('v24.15.0', '^22.22.3 || ^24.15.0 || >=26.0.0'), true);
  assert.equal(engineMatches('v24.14.0', '^22.22.3 || ^24.15.0 || >=26.0.0'), false);
  assert.equal(engineMatches('v23.0.0', '^22.22.3 || ^24.15.0 || >=26.0.0'), false);
  assert.throws(() => engineMatches('v26.0.0', '~26'), /Unsupported/);
});

test('snapshot copies current source/configs but excludes secrets, builds, dependencies and links', async () => {
  const temporary = await mkdtemp(path.join(tmpdir(), 'preflight-snapshot-test-'));
  try {
    const source = path.join(temporary, 'checkout');
    for (const folder of ['src/Frontend/node_modules', 'src/Api/obj', 'src/Api/bin', 'src/Api/.aspire', 'docs', 'lab']) await mkdir(path.join(source, folder), { recursive: true });
    await writeFile(path.join(source, 'src/Api/current.cs'), 'uncommitted source change');
    await writeFile(path.join(source, 'lab/current.md'), 'uncommitted lab change');
    await writeFile(path.join(source, 'global.json'), '{"sdk":{"version":"11.0.100"}}');
    await writeFile(path.join(source, 'src/Api/.env'), 'SECRET');
    await writeFile(path.join(source, 'src/Api/secrets.json'), 'SECRET');
    await writeFile(path.join(source, 'src/Api/obj/asset'), 'build');
    await writeFile(path.join(source, 'src/Frontend/node_modules/asset'), 'dependency');
    const snapshot = await createSnapshot(source, { tempParent: temporary });
    const concurrent = await createSnapshot(source, { tempParent: temporary });
    assert.notEqual(snapshot.root, concurrent.root, 'concurrent preflights must have different launcher targets');
    await concurrent.remove();
    assert.equal(await readFile(path.join(snapshot.root, 'src/Api/current.cs'), 'utf8'), 'uncommitted source change');
    assert.equal(await readFile(path.join(snapshot.root, 'lab/current.md'), 'utf8'), 'uncommitted lab change');
    assert.match(await readFile(path.join(snapshot.root, 'global.json'), 'utf8'), /11.0.100/);
    for (const file of ['src/Api/.env', 'src/Api/secrets.json', 'src/Api/obj', 'src/Api/bin', 'src/Api/.aspire', 'src/Frontend/node_modules']) await assert.rejects(access(path.join(snapshot.root, file)));
    assert.ok(snapshot.env.BATTLESHIP_BUILD_ROOT.startsWith(snapshot.directory));
    if (process.platform !== 'win32') assert.equal((await stat(snapshot.directory)).mode & 0o777, 0o700);
    await snapshot.remove();
    await assert.rejects(access(snapshot.directory));
    assert.equal(await readFile(path.join(source, 'src/Api/current.cs'), 'utf8'), 'uncommitted source change');
  } finally { await rm(temporary, { recursive: true, force: true }); }
});

test('snapshot rejects source symlinks and cleans partial copies without touching their targets', { skip: process.platform === 'win32' }, async () => {
  const temporary = await mkdtemp(path.join(tmpdir(), 'preflight-snapshot-link-test-'));
  try {
    const source = path.join(temporary, 'checkout');
    for (const folder of ['src', 'docs', 'lab']) await mkdir(path.join(source, folder), { recursive: true });
    const outside = path.join(temporary, 'outside');
    await writeFile(outside, 'untouched');
    await symlink(outside, path.join(source, 'src/linked.cs'));
    await assert.rejects(createSnapshot(source, { tempParent: temporary }), /refuses source symlink/);
    assert.equal(await readFile(outside, 'utf8'), 'untouched');
  } finally { await rm(temporary, { recursive: true, force: true }); }
});

test('JSON accepts CLI progress, rejects absent or partial output', () => {
  assert.deepEqual(jsonOutput('\x1b[2mChecking\x1b[0m\n{ "checks": [] }\n'), { checks: [] });
  assert.throws(() => jsonOutput('progress only'), /malformed/);
  assert.throws(() => jsonOutput('{"partial":'), /malformed/);
});

test('remote gateway and redirect-bearing URLs are refused before any HTTP request', async () => {
  for (const url of ['https://localhost:80', 'http://example.com:80', 'http://user:secret@localhost:80']) {
    await assert.rejects(smokeRequests(url, () => { throw new Error('must not fetch'); }), /refusing/);
  }
});

test('native runner bounds waits and never includes raw stdout in failure message', async () => {
  await assert.rejects(command(process.execPath, ['-e', 'console.log("SECRET"); setTimeout(() => {}, 10000)'], { timeout: 100 }), error => {
    assert.match(error.message, /failed or timed out/);
    assert.ok(!error.message.includes('SECRET'));
    return true;
  });
  await assert.rejects(command('battleship-preflight-nonexistent-tool', [], { timeout: 1000 }), /not found on PATH/);
});

test('selective skip flags are explicit and do not claim full success', async () => {
  const f = fixture({ options: { args: ['--skip-images', '--skip-restore', '--skip-smoke'] } });
  assert.equal(await runPreflight(f.options), 0);
  assert.match(f.lines.join('\n'), /Preflight: INCOMPLETE/);
  assert.ok(!f.calls.some(c => ['start', 'stop', 'ci', 'pull', 'restore', 'run'].includes(c.args?.[0])));
});

test('Podman reported by doctor is used instead of Docker for pulls', async () => {
  const f = fixture({ command(tool, args, options, { doctor }) {
    if (args[0] === 'doctor') return JSON.stringify({ checks: doctor.checks.map(c => c.name === 'docker' ? { ...c, name: 'podman' } : c) });
    if (tool === 'podman' && args[0] === 'pull') return '';
  }, options: { args: ['--skip-smoke'] } });
  assert.equal(await runPreflight(f.options), 0);
  assert.equal(f.calls.filter(c => c.tool === 'podman').length, 3);
  assert.ok(!f.calls.some(c => c.tool === 'docker'));
});

test('lab-added PostgreSQL and Redis are pulled from the model, not a hardcoded list', async () => {
  const f = fixture({ command(tool, args) {
    if (tool === 'dotnet' && args[0] === 'run') return JSON.stringify({ images: [
      { name: 'postgres', image: 'docker.io/library/postgres:18.7' },
      { name: 'redis', image: 'docker.io/library/redis:8.9' },
    ] });
  }, options: { args: ['--skip-smoke'] } });
  assert.equal(await runPreflight(f.options), 0);
  assert.deepEqual(f.calls.filter(c => c.tool === 'docker').map(c => c.args[1]), ['docker.io/library/postgres:18.7', 'docker.io/library/redis:8.9']);
});

test('PowerShell wrapper help works from another cwd when pwsh is available', async t => {
  const result = await new Promise(resolve => {
    const child = spawn('pwsh', ['-NoProfile', '-File', path.join(repoRoot, 'lab/preflight/preflight.ps1'), '-Help'], { cwd: tmpdir() });
    let output = '', error = '';
    child.stdout.on('data', data => { output += data; });
    child.stderr.on('data', data => { error += data; });
    child.on('error', failure => resolve({ missing: failure.code === 'ENOENT', error: failure.message }));
    child.on('close', code => resolve({ code, output, error }));
  });
  if (result.missing) { t.skip('PowerShell not installed; shared runner tests still cover the checks'); return; }
  assert.equal(result.code, 0, result.error);
  assert.match(result.output, /Usage: preflight.sh/);
});

test('shell wrapper handles missing Node from another cwd, without installing anything', { skip: process.platform === 'win32' }, async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'battleship-preflight-test-'));
  try {
    // dirname is the sole external wrapper dependency; the script itself invokes no other tools.
    await mkdir(path.join(dir, 'bin'));
    await writeFile(path.join(dir, 'bin/dirname'), '#!/bin/bash\n/bin/dirname "$@"\n', { mode: 0o700 });
    const result = await new Promise(resolve => {
      const child = spawn('/bin/bash', [path.join(repoRoot, 'lab/preflight/preflight.sh'), '--check-only'], { cwd: dir, env: { ...process.env, PATH: path.join(dir, 'bin') } });
      let output = ''; child.stdout.on('data', data => { output += data; });
      child.on('close', code => resolve({ code, output }));
    });
    assert.equal(result.code, 1);
    assert.match(result.output, /FAIL Node/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
