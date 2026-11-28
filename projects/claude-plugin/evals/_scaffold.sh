#!/usr/bin/env bash
# Shared scaffold of the cases: the fixture project, and the magma package of the arm under test
# linked into its node_modules. The arm is the built magma package (projects/stencil of a
# worktree) named in evals/.magma-build, written before each arm's run (not committed).
set -euo pipefail
evals="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
build="$(cat "$evals/.magma-build")"
test -f "$build/dist/mcp/cli.js" || { echo "no built magma at $build" >&2; exit 1; }
cp -R "$evals/_fixture/." .
mkdir -p node_modules/@maggioli-design-system
ln -s "$build" node_modules/@maggioli-design-system/magma
