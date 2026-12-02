#!/usr/bin/env bash
# One round of the view cases on one arm: the runs of each model, kept, then their pages rendered
# (_views.mjs) and their traces read (_context.mjs). Run it from projects/claude-plugin of the
# worktree of the arm, with evals/.magma-build written (README, "The arms").
#
#   evals/_round.sh <label> [runs] [models...]
#   evals/_round.sh main 5 claude-haiku-5-5 claude-sonnet-5-5
#
# Each run spends the quota of the plan the claude command is signed in to: check
# `claude auth status` first (README, "Running it"). The results land in evals/results/<label>/.
set -euo pipefail
label="${1:?label of the round, such as main}"
runs="${2:-5}"
shift $(( $# > 1 ? 2 : 1 ))
models=("$@")
if [ ${#models[@]} -eq 0 ]; then models=(claude-haiku-5-5 claude-sonnet-5-5); fi
out="evals/results/$label"
mkdir -p "$out"
test -f evals/.magma-build || { echo "write evals/.magma-build first" >&2; exit 1; }
claude auth status | grep -E '"(orgName|subscriptionType)"'
for model in "${models[@]}"; do
  claude plugin eval . --case 'view-*' --model "$model" --judge-model claude-sonnet-5-5 \
    --runs "$runs" --ablation none --scaffold --mocks off --trust-plugin --no-publish --keep-temp \
    --allow-tools Write Edit "mcp__plugin_magma_magma__*" --disallow-tools Agent \
    --max-cost-usd 40 -j 3 --json "$out/$model.json" --report "$out/$model.html" || true
done
root="$(git rev-parse --show-toplevel)"
(cd "$root" && node projects/claude-plugin/evals/_views.mjs "projects/claude-plugin/$out"/claude-*.json --out "projects/claude-plugin/$out/views")
(cd "$root" && node projects/claude-plugin/evals/_context.mjs "projects/claude-plugin/$out"/claude-*.json --out "projects/claude-plugin/$out/context")
