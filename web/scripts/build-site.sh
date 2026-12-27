#!/usr/bin/env bash
# Assembles everything glossolalia.app serves into _site/ at the repo root:
#   - the built web app, as the front page
#   - the app's pages again under /play/, where it used to live, so old links work
#   - the files at the repo root, such as CNAME
# Every tracked file outside web/ is copied, so a new page at the repo root is
# published without changing this script.
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
site="$root/_site"

if [ ! -f "$root/web/dist/index.html" ]; then
  echo "web/dist is missing. Run 'npm run build' in web/ first." >&2
  exit 1
fi
for name in play $(ls -A "$root/web/dist"); do
  if [ -n "$(git -C "$root" ls-files -- "$name")" ]; then
    echo "The repo has its own $name at the root, which would collide with the web app." >&2
    exit 1
  fi
done

rm -rf "$site"
mkdir -p "$site"
git -C "$root" ls-files -z -- . ':!web' ':!.github' ':!.gitignore' ':!**/.DS_Store' ':!.DS_Store' |
  tar -C "$root" --null -T - -cf - |
  tar -xf - -C "$site"
cp -R "$root/web/dist/." "$site/"
mkdir "$site/play"
cp "$root/web/dist/index.html" "$root/web/dist/credits.html" "$site/play/"

echo "Built $site ($(find "$site" -type f | wc -l | tr -d ' ') files)"
