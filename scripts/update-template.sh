#!/usr/bin/env bash
# Replaces the template's own files with the newest ones and stages the result.
# Yours are left alone: portfolio.config.ts, content/ and whatever you added to
# public/. Workflow files stay too, because GitHub doesn't let a workflow edit them.
# Usage: scripts/update-template.sh <template repository>
set -euo pipefail

git fetch --quiet --depth 1 "$1" main
new=FETCH_HEAD

git rm -r --quiet --ignore-unmatch src scripts tests e2e
for path in $(git ls-tree --name-only "$new"); do
  case "$path" in
    portfolio.config.ts | content | public | .github | README.md) ;;
    *) git checkout --quiet "$new" -- "$path" ;;
  esac
done
# Only the folders in public/ that belong to the template.
for path in public/samples public/templates public/placeholders; do
  git checkout --quiet "$new" -- "$path"
done
