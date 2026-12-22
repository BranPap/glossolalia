#!/usr/bin/env bash
# Assembles everything glossolalia.app serves into _site/ at the repo root:
#   - the files at the repo root, such as the front page that redirects to the app
#   - the built web app, under /play/
# Every tracked file outside web/ is copied, so a new page at the repo root is
# published without changing this script.
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
site="$root/_site"

if [ ! -f "$root/web/dist/index.html" ]; then
  echo "web/dist is missing. Run 'npm run build' in web/ first." >&2
  exit 1
fi
if [ -n "$(git -C "$root" ls-files play)" ]; then
  echo "The repo has its own play/ folder, which would collide with the web app." >&2
  exit 1
fi

rm -rf "$site"
mkdir -p "$site"
git -C "$root" ls-files -z -- . ':!web' ':!.github' ':!.gitignore' ':!**/.DS_Store' ':!.DS_Store' |
  tar -C "$root" --null -T - -cf - |
  tar -xf - -C "$site"
cp -R "$root/web/dist" "$site/play"

echo "Built $site ($(find "$site" -type f | wc -l | tr -d ' ') files)"
