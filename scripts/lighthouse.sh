#!/usr/bin/env bash
# Runs Lighthouse CI against every page in a deployed site's sitemap and fails if any category scores below 95.
# Usage: scripts/lighthouse.sh <base-url> [extra lhci arguments]
set -euo pipefail

base_url="${1:?Usage: scripts/lighthouse.sh <base-url> [extra lhci arguments]}"
shift

# The test environment requires HTTP basic credentials, read from SITE_USERNAME and SITE_PASSWORD.
# Lighthouse gets them in the page URLs rather than a header: it fetches robots.txt and
# stylesheets without extra headers, and Chrome answers those challenges only from the URL's
# credentials. Reports then contain the credentials, so they stay on the machine that ran the audit.
audit_base="${base_url%/}"
curl_config=""
if [[ -n "${SITE_USERNAME:-}" && -n "${SITE_PASSWORD:-}" ]]; then
  userinfo="$(node -e 'process.stdout.write(process.argv.slice(1).map(encodeURIComponent).join(":"))' \
    "$SITE_USERNAME" "$SITE_PASSWORD")"
  token="$(printf '%s:%s' "$SITE_USERNAME" "$SITE_PASSWORD" | base64 | tr -d '\n')"
  # GitHub masks the secrets themselves but not their encodings.
  if [[ -n "${GITHUB_ACTIONS:-}" ]]; then
    echo "::add-mask::$userinfo"
    echo "::add-mask::$token"
  fi
  audit_base="${audit_base/:\/\//://$userinfo@}"
  # Passed to curl on stdin, so the header is not on its command line.
  curl_config="header = \"Authorization: Basic $token\""
fi

# Pages come from the deployed sitemap, so the audit covers exactly what the
# environment serves. The sitemap lists prod URLs; only their paths are used.
paths="$(printf '%s\n' "$curl_config" |
  curl --config - --fail --silent --show-error "${base_url%/}/sitemap-0.xml" |
  grep -o '<loc>[^<]*</loc>' | sed -E 's#<loc>https?://[^/]+##; s#</loc>##')"
if [[ -z "$paths" ]]; then
  echo "No pages found in ${base_url%/}/sitemap-0.xml" >&2
  exit 1
fi

args=()
while IFS= read -r path; do
  args+=("--collect.url=${audit_base}${path:-/}")
done <<<"$paths"

npx lhci autorun --config=lighthouserc.json "${args[@]}" "$@"
