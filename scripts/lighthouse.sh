#!/usr/bin/env bash
# Runs Lighthouse CI against every page of a site and fails if any category scores below 95.
# Usage: scripts/lighthouse.sh <base-url> [extra lhci arguments]
set -euo pipefail

base_url="${1:?Usage: scripts/lighthouse.sh <base-url> [extra lhci arguments]}"
shift

urls=(/ /work /about)
for file in src/content/projects/*.md; do
  slug="$(basename "$file" .md)"
  urls+=("/work/$slug")
done

args=()
for path in "${urls[@]}"; do
  args+=("--collect.url=${base_url%/}${path}")
done

npx lhci autorun --config=lighthouserc.json "${args[@]}" "$@"
