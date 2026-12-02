#!/usr/bin/env bash
# Scaffold of the view cases: the fixture of _scaffold.sh, then a project set up as Magma's
# docs/agents/assets.md says (_fixture-views: src/app.css with the Magma styles and fonts,
# src/tailwind.css with Tailwind 4 and the Magma theme, index.html linking their build and the
# loader of the components), told as the studio with the argument `studio` (_fixture-studio).
# The packages come from the worktree of the arm, the one whose built magma .magma-build names:
# styles and design-tokens from its projects, Tailwind, normalize.css and the fonts from its
# node_modules.
set -euo pipefail
evals="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
"$evals/_scaffold.sh"
cp -R "$evals/_fixture-views/." .
if [ "${1:-}" = studio ]; then cp -R "$evals/_fixture-studio/." .; fi
build="$(cat "$evals/.magma-build")"
arm="$(cd "$build/../.." && pwd)"
ln -s "$arm/projects/styles" node_modules/@maggioli-design-system/styles
ln -s "$arm/projects/design-tokens" node_modules/@maggioli-design-system/design-tokens
for package in tailwindcss normalize.css @fontsource/karla @fontsource/merriweather @fontsource/roboto @fontsource/roboto-mono; do
  test -e "$arm/node_modules/$package" || { echo "no $package in $arm/node_modules" >&2; exit 1; }
  mkdir -p "node_modules/$(dirname "$package")"
  ln -s "$arm/node_modules/$package" "node_modules/$package"
done
