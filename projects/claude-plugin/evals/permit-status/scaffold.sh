#!/usr/bin/env bash
# The fixture project with the magma of the arm under test (../_scaffold.sh).
set -euo pipefail
exec "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../_scaffold.sh"
