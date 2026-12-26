#!/bin/sh
# Checks, builds and deploys one commit (default: HEAD) to https://ekanem.online.
# Uses the Cloudflare login on this computer: npx wrangler login
set -eu
root=$(git rev-parse --show-toplevel)
sha=$(git rev-parse "${1:-HEAD}^{commit}")
[ -d "$root/node_modules" ] || { echo "Run npm install first." >&2; exit 1; }

# Build a clean copy of the commit, so unsaved work never goes live
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
git -C "$root" archive "$sha" | tar -x -C "$dir"
ln -s "$root/node_modules" "$dir/node_modules"
cd "$dir" && cd "$(pwd -P)"

npx tsc -p tsconfig.app.json
npm run --silent lint
npm run --silent build
WRANGLER_HIDE_BANNER=true npx --yes wrangler@4.177.0 pages deploy dist \
  --project-name michael-ekanem --branch main --commit-hash "$sha" \
  --commit-message "$(git -C "$root" log -1 --format=%s "$sha")"
