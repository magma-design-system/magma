#!/usr/bin/env bash
# The project of the view cases (../_scaffold-views.sh).
set -euo pipefail
exec "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../_scaffold-views.sh"
