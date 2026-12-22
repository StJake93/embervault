#!/bin/sh
# Publish the exact game tree tested on main, leaving other files out of Pages.
set -eu
cd "$(git rev-parse --show-toplevel)"
git fetch origin main gh-pages
head=$(git rev-parse HEAD)
if [ "$head" != "$(git rev-parse origin/main)" ] || [ -n "$(git status --porcelain)" ]; then
  echo 'Check out a clean copy of the published main commit before deploying.' >&2
  exit 1
fi
node --test tests/*.test.js
tree=$(git rev-parse "$head:docs")
parent=$(git rev-parse origin/gh-pages)
if [ "$tree" = "$(git rev-parse "$parent^{tree}")" ]; then
  echo 'Pages already contains this version.'
  exit 0
fi
commit=$(git commit-tree "$tree" -p "$parent" -m "Publish Embervault from $head")
git push origin "$commit:refs/heads/gh-pages"
