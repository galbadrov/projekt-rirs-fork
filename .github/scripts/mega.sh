#!/usr/bin/env bash
set -euo pipefail
# Project-wide scanners see only changed sources and the dependency inventories.
scope=$(mktemp -d)
git diff --name-only -z --diff-filter=ACMRT "$1" HEAD > "$scope.files"
while IFS= read -r -d '' path; do
  case "/$path" in
    */node_modules/*|*/generated/*|*/dist/*|*/build/*|*/coverage/*|*/out/*) continue ;;
    *.ts|*.tsx|*.mts|*.cts|*.js|*.jsx|*.mjs|*.cjs)
      test ! -L "$path"
      mkdir -p "$scope/$(dirname "$path")"
      cp "$path" "$scope/$path" ;;
  esac
done < "$scope.files"
for app in backend frontend e2e mcp-server; do
  mkdir -p "$scope/$app"
  cp "$app"/package{,-lock}.json "$scope/$app/"
done
cp .mega-linter.yml .semgrep.yml .jscpd.json .github/scripts/eslint.config.mjs "$scope/"
docker run --rm -v "$scope:/tmp/lint" -e DEFAULT_WORKSPACE=/tmp/lint \
  ghcr.io/oxsecurity/megalinter-javascript:v10.2.0
