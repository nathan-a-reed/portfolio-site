#!/usr/bin/env bash
# Runs Lighthouse CI against every page in a deployed site's sitemap and fails if any category scores below 95.
# Usage: scripts/lighthouse.sh <base-url> [extra lhci arguments]
set -euo pipefail

base_url="${1:?Usage: scripts/lighthouse.sh <base-url> [extra lhci arguments]}"
shift

# Pages come from the deployed sitemap, so the audit covers exactly what the
# environment serves. The sitemap lists prod URLs; only their paths are used.
paths="$(curl --fail --silent --show-error "${base_url%/}/sitemap-0.xml" |
  grep -o '<loc>[^<]*</loc>' | sed -E 's#<loc>https?://[^/]+##; s#</loc>##')"
if [[ -z "$paths" ]]; then
  echo "No pages found in ${base_url%/}/sitemap-0.xml" >&2
  exit 1
fi

args=()
while IFS= read -r path; do
  args+=("--collect.url=${base_url%/}${path:-/}")
done <<<"$paths"

npx lhci autorun --config=lighthouserc.json "${args[@]}" "$@"
