# Windows PowerShell 5.1 and PowerShell 7. No modules or Python required.
[CmdletBinding()]
param([switch]$CheckOnly, [switch]$SkipImages, [switch]$SkipRestore, [switch]$SkipSmoke, [switch]$Help)
$ErrorActionPreference = 'Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Output 'FAIL Node: install the Node version required by src/Frontend/package-lock.json, with your approval.'
    Write-Output 'SKIP Remaining checks: Node is required to run preflight.'
    Write-Output 'Preflight summary: FAIL (Node missing; no preparation performed).'
    exit 1
}
& node -e 'process.exit(Number(process.versions.node.split(String.fromCharCode(46))[0]) >= 22 ? 0 : 1)'
if ($LASTEXITCODE -ne 0) {
    Write-Output 'FAIL Node: preflight needs Node 22 or newer; use the frontend requirement in src/Frontend/package-lock.json.'
    Write-Output 'SKIP Remaining checks: Node cannot run the shared checker.'
    Write-Output 'Preflight summary: FAIL (Node unsupported; no preparation performed).'
    exit 1
}
$nodeArgs = @((Join-Path $PSScriptRoot 'preflight.mjs'))
if ($CheckOnly) { $nodeArgs += '--check-only' }
if ($SkipImages) { $nodeArgs += '--skip-images' }
if ($SkipRestore) { $nodeArgs += '--skip-restore' }
if ($SkipSmoke) { $nodeArgs += '--skip-smoke' }
if ($Help) { $nodeArgs += '--help' }
& node @nodeArgs
exit $LASTEXITCODE
