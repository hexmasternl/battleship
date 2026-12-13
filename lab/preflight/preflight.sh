#!/usr/bin/env bash
# Compatible with the Bash 3.2 shipped by macOS. All checks live in the shared Node runner.
set -u
script_dir="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)" || exit 1
if ! command -v node >/dev/null 2>&1; then
  printf '%s\n' 'FAIL Node: install the Node version required by src/Frontend/package-lock.json, with your approval.' 'SKIP Remaining checks: Node is required to run preflight.' 'Preflight summary: FAIL (Node missing; no preparation performed).'
  exit 1
fi
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' >/dev/null 2>&1; then
  printf '%s\n' 'FAIL Node: preflight needs Node 22 or newer; use the frontend requirement in src/Frontend/package-lock.json.' 'SKIP Remaining checks: Node cannot run the shared checker.' 'Preflight summary: FAIL (Node unsupported; no preparation performed).'
  exit 1
fi
exec node "$script_dir/preflight.mjs" "$@"
